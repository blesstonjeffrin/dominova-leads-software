import * as XLSX from 'xlsx'
import { supabase } from '../../../lib/supabase'
import type { LeadImportBatch } from '../../../lib/types'
import { isValidPhone, isValidUrl, normalizePhone } from '../../../lib/utils'

export interface ParsedExcelResult {
  headers: string[]
  rows: Array<Record<string, unknown>>
}

export interface ColumnMapping {
  organization_name: string
  contact_number: string
  google_business_url: string
}

export interface ValidatedRow {
  rowNumber: number
  organization_name: string
  contact_number: string
  contact_number_normalized: string
  google_business_url: string
  isValid: boolean
  isDuplicate: boolean
  duplicateReason?: string
  errors: string[]
}

export const importService = {
  async parseExcelFile(file: File): Promise<ParsedExcelResult> {
    const buffer = await file.arrayBuffer()
    const workbook = XLSX.read(buffer, { type: 'array' })
    const sheetName = workbook.SheetNames[0]
    if (!sheetName) throw new Error('The uploaded workbook has no sheets.')

    const sheet = workbook.Sheets[sheetName]
    const rawRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: '' })
    if (rawRows.length === 0) throw new Error('The uploaded sheet is empty.')

    const headers = Object.keys(rawRows[0] || {})
    return { headers, rows: rawRows }
  },

  guessColumnMapping(headers: string[]): ColumnMapping {
    const findHeader = (patterns: string[]) =>
      headers.find((h) => patterns.some((p) => h.toLowerCase().includes(p))) || ''

    return {
      organization_name: findHeader(['organization', 'company', 'business', 'name', 'org']),
      contact_number: findHeader(['phone', 'contact', 'mobile', 'number', 'tel']),
      google_business_url: findHeader(['google', 'url', 'gbp', 'profile', 'link', 'map']),
    }
  },

  async validateAndDetectDuplicates(
    rows: Array<Record<string, unknown>>,
    mapping: ColumnMapping
  ): Promise<ValidatedRow[]> {
    // Fetch existing normalized phones & org names for duplicate check
    const { data: existingLeads } = await supabase
      .from('leads')
      .select('organization_name, contact_number_normalized')

    const existingPhones = new Set(
      (existingLeads || [])
        .map((l) => l.contact_number_normalized)
        .filter((p): p is string => Boolean(p))
    )
    const existingOrgs = new Set(
      (existingLeads || []).map((l) => l.organization_name.trim().toLowerCase())
    )

    const seenPhonesInFile = new Set<string>()
    const seenOrgsInFile = new Set<string>()

    return rows.map((raw, index) => {
      const rowNumber = index + 2 // 1-based + header row
      const org = String(raw[mapping.organization_name] ?? '').trim()
      const phone = String(raw[mapping.contact_number] ?? '').trim()
      const url = String(raw[mapping.google_business_url] ?? '').trim()
      const normalized = normalizePhone(phone)
      const errors: string[] = []

      if (!org) errors.push('Missing organization name')
      if (phone && !isValidPhone(phone)) errors.push('Invalid phone number')
      if (url && !isValidUrl(url)) errors.push('Malformed URL (must start with http/https)')

      let isDuplicate = false
      let duplicateReason: string | undefined

      if (normalized && (existingPhones.has(normalized) || seenPhonesInFile.has(normalized))) {
        isDuplicate = true
        duplicateReason = existingPhones.has(normalized)
          ? 'Phone number already exists in database'
          : 'Duplicate phone number in file'
      } else if (org && (existingOrgs.has(org.toLowerCase()) || seenOrgsInFile.has(org.toLowerCase()))) {
        isDuplicate = true
        duplicateReason = existingOrgs.has(org.toLowerCase())
          ? 'Organization name already exists in database'
          : 'Duplicate organization name in file'
      }

      if (normalized) seenPhonesInFile.add(normalized)
      if (org) seenOrgsInFile.add(org.toLowerCase())

      return {
        rowNumber,
        organization_name: org,
        contact_number: phone,
        contact_number_normalized: normalized,
        google_business_url: url,
        isValid: errors.length === 0,
        isDuplicate,
        duplicateReason,
        errors,
      }
    })
  },

  async executeImport(
    file: File,
    validatedRows: ValidatedRow[],
    importedBy: string,
    skipDuplicates = true,
    projectName?: string,
    description?: string
  ) {
    const invalidRows = validatedRows.filter((r) => !r.isValid)
    const duplicateRows = validatedRows.filter((r) => r.isValid && r.isDuplicate)
    const rowsToInsert = validatedRows.filter(
      (r) => r.isValid && (!skipDuplicates || !r.isDuplicate)
    )

    // Store original file in Supabase Storage for auditing (best-effort)
    let filePath: string | null = null
    try {
      const safeName = `${Date.now()}_${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`
      const { data: uploadData } = await supabase.storage
        .from('lead-imports')
        .upload(safeName, file)
      if (uploadData?.path) filePath = uploadData.path
    } catch {
      // Continue even if storage bucket is not configured yet
    }

    const errorReport = invalidRows.map((r) => ({
      row: r.rowNumber,
      reason: r.errors.join('; '),
      data: {
        organization_name: r.organization_name,
        contact_number: r.contact_number,
        google_business_url: r.google_business_url,
      },
    }))

    const cleanProjectName =
      projectName?.trim() || file.name.replace(/\.(xlsx|xls|csv)$/i, '')

    const { data: batch, error: batchError } = await supabase
      .from('lead_import_batches')
      .insert({
        project_name: cleanProjectName,
        description: description?.trim() || null,
        file_name: file.name,
        file_path: filePath,
        total_rows: validatedRows.length,
        valid_rows: validatedRows.filter((r) => r.isValid).length,
        invalid_rows: invalidRows.length,
        duplicate_rows: duplicateRows.length,
        imported_rows: rowsToInsert.length,
        imported_by: importedBy,
        status: rowsToInsert.length > 0 ? 'completed' : 'failed',
        error_report: errorReport.length > 0 ? errorReport : null,
      })
      .select()
      .single()

    if (batchError) throw batchError

    // Insert in chunks of 250 for reliability
    const CHUNK_SIZE = 250
    for (let i = 0; i < rowsToInsert.length; i += CHUNK_SIZE) {
      const chunk = rowsToInsert.slice(i, i + CHUNK_SIZE).map((r) => ({
        organization_name: r.organization_name,
        contact_number: r.contact_number || null,
        google_business_url: r.google_business_url || null,
        import_batch_id: batch.id,
        status: 'unallocated',
        pipeline_stage: 'new_lead',
      }))
      const { error: insertErr } = await supabase.from('leads').insert(chunk)
      if (insertErr) throw insertErr
    }

    await supabase.from('audit_logs').insert({
      user_id: importedBy,
      action: 'leads_imported',
      entity_type: 'lead_import_batches',
      entity_id: batch.id,
      new_values: {
        file_name: file.name,
        imported_rows: rowsToInsert.length,
        invalid_rows: invalidRows.length,
        duplicate_rows: duplicateRows.length,
      },
    })

    return batch as LeadImportBatch
  },

  async fetchImportBatches(): Promise<LeadImportBatch[]> {
    const { data, error } = await supabase
      .from('lead_import_batches')
      .select('*, importer:profiles!lead_import_batches_imported_by_fkey(full_name, email)')
      .order('created_at', { ascending: false })
      .limit(50)
    if (error) throw error

    const batches = (data || []) as unknown as LeadImportBatch[]

    const { data: unallocRows } = await supabase
      .from('leads')
      .select('import_batch_id')
      .is('current_assignee_id', null)
      .not('import_batch_id', 'is', null)

    const unallocMap = new Map<string, number>()
    for (const r of unallocRows || []) {
      const bid = r.import_batch_id as string
      unallocMap.set(bid, (unallocMap.get(bid) || 0) + 1)
    }

    return batches.map((b) => ({
      ...b,
      unallocated_count: unallocMap.get(b.id) || 0,
    }))
  },
}
