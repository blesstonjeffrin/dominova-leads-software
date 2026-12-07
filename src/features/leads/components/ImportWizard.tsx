import { useState } from 'react'
import { AlertCircle, CheckCircle2, Download, FileSpreadsheet } from 'lucide-react'
import toast from 'react-hot-toast'
import * as XLSX from 'xlsx'
import {
  importService,
  type ColumnMapping,
  type ValidatedRow,
} from '../services/importService'
import { useExecuteImport } from '../hooks/useLeadImport'
import { Card } from '../../../components/ui/Card'
import { FileUpload } from '../../../components/ui/FileUpload'
import { Input } from '../../../components/ui/Input'
import { Select } from '../../../components/ui/Select'
import { Button } from '../../../components/ui/Button'
import { Badge } from '../../../components/ui/Badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../../../components/ui/Table'

type Step = 'upload' | 'map' | 'validate' | 'done'

export function ImportWizard() {
  const [step, setStep] = useState<Step>('upload')
  const [file, setFile] = useState<File | null>(null)
  const [projectName, setProjectName] = useState('')
  const [projectDesc, setProjectDesc] = useState('')
  const [headers, setHeaders] = useState<string[]>([])
  const [rawRows, setRawRows] = useState<Array<Record<string, unknown>>>([])
  const [mapping, setMapping] = useState<ColumnMapping>({
    organization_name: '',
    contact_number: '',
    google_business_url: '',
  })
  const [validated, setValidated] = useState<ValidatedRow[]>([])
  const [skipDuplicates, setSkipDuplicates] = useState(true)
  const [validating, setValidating] = useState(false)
  const [importedCount, setImportedCount] = useState(0)

  const executeImport = useExecuteImport()

  const handleFileSelect = async (selected: File | null) => {
    setFile(selected)
    if (!selected) return
    try {
      const parsed = await importService.parseExcelFile(selected)
      setHeaders(parsed.headers)
      setRawRows(parsed.rows)
      setProjectName(selected.name.replace(/\.(xlsx|xls|csv)$/i, ''))
      setMapping(importService.guessColumnMapping(parsed.headers))
      setStep('map')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to parse Excel file')
    }
  }

  const handleValidate = async () => {
    if (!projectName.trim()) {
      toast.error('Please enter a Lead Project Name')
      return
    }
    if (!mapping.organization_name) {
      toast.error('Please map the Organization Name column')
      return
    }
    setValidating(true)
    try {
      const result = await importService.validateAndDetectDuplicates(rawRows, mapping)
      setValidated(result)
      setStep('validate')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Validation failed')
    } finally {
      setValidating(false)
    }
  }

  const handleConfirmImport = async () => {
    if (!file) return
    const batch = await executeImport.mutateAsync({
      file,
      validatedRows: validated,
      skipDuplicates,
      projectName: projectName.trim(),
      description: projectDesc.trim(),
    })
    setImportedCount(batch.imported_rows)
    setStep('done')
  }

  const downloadErrorReport = () => {
    const badRows = validated.filter((r) => !r.isValid || r.isDuplicate)
    const exportData = badRows.map((r) => ({
      Row: r.rowNumber,
      Organization: r.organization_name,
      Phone: r.contact_number,
      URL: r.google_business_url,
      Status: !r.isValid ? 'Invalid' : 'Duplicate',
      Reason: !r.isValid ? r.errors.join('; ') : r.duplicateReason || 'Duplicate',
    }))
    const ws = XLSX.utils.json_to_sheet(exportData)
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, 'Import Issues')
    XLSX.writeFile(wb, `import-issues-${Date.now()}.xlsx`)
  }

  const validCount = validated.filter((r) => r.isValid).length
  const invalidCount = validated.filter((r) => !r.isValid).length
  const duplicateCount = validated.filter((r) => r.isValid && r.isDuplicate).length
  const readyCount = validated.filter(
    (r) => r.isValid && (!skipDuplicates || !r.isDuplicate)
  ).length

  return (
    <Card>
      {/* Stepper indicator */}
      <div className="mb-6 flex items-center gap-2 text-xs font-medium">
        {(['upload', 'map', 'validate', 'done'] as Step[]).map((s, idx) => (
          <div key={s} className="flex items-center gap-2">
            <span
              className={`flex h-6 w-6 items-center justify-center rounded-full text-2xs font-semibold ${
                step === s
                  ? 'bg-accent-600 text-white'
                  : 'bg-surface-tertiary text-content-secondary dark:bg-surface-dark-tertiary'
              }`}
            >
              {idx + 1}
            </span>
            <span className="capitalize hidden sm:inline">{s}</span>
            {idx < 3 && <span className="text-content-tertiary">/</span>}
          </div>
        ))}
      </div>

      {step === 'upload' && (
        <div className="space-y-4">
          <FileUpload
            label="Upload Business Leads Excel Sheet (.xlsx, .xls, .csv)"
            selectedFile={file}
            onFileSelect={handleFileSelect}
          />
          <p className="text-xs text-content-secondary dark:text-content-dark-secondary">
            Expected columns: <strong>Organization Name</strong>, <strong>Contact Number</strong>,{' '}
            <strong>Google Business Profile URL</strong>. Supports large sheets (1,200+ rows).
          </p>
        </div>
      )}

      {step === 'map' && (
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold">Map Columns &amp; Preview</h3>
              <p className="text-xs text-content-secondary">
                Detected {rawRows.length} rows in <strong>{file?.name}</strong>
              </p>
            </div>
            <Button variant="ghost" size="sm" onClick={() => setStep('upload')}>
              Change File
            </Button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 rounded-md border border-surface-border bg-surface-secondary/40 p-3.5 dark:border-surface-dark-border dark:bg-surface-dark-tertiary/30">
            <Input
              label="Lead Project Name *"
              placeholder="e.g. Bangalore Dental Clinics - Nov"
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              helpText="Use this project name later when allocating leads to employees."
              required
            />
            <Input
              label="Project Description (Optional)"
              placeholder="e.g. Google Maps scrape - South Zone"
              value={projectDesc}
              onChange={(e) => setProjectDesc(e.target.value)}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <Select
              label="Organization Name *"
              value={mapping.organization_name}
              placeholder="Select column..."
              onChange={(e) =>
                setMapping({ ...mapping, organization_name: e.target.value })
              }
              options={headers.map((h) => ({ value: h, label: h }))}
            />
            <Select
              label="Contact Number"
              value={mapping.contact_number}
              placeholder="Select column..."
              onChange={(e) => setMapping({ ...mapping, contact_number: e.target.value })}
              options={headers.map((h) => ({ value: h, label: h }))}
            />
            <Select
              label="Google Business Profile URL"
              value={mapping.google_business_url}
              placeholder="Select column..."
              onChange={(e) =>
                setMapping({ ...mapping, google_business_url: e.target.value })
              }
              options={headers.map((h) => ({ value: h, label: h }))}
            />
          </div>

          <div>
            <p className="mb-2 text-xs font-medium text-content-secondary">
              File Preview (first 5 rows)
            </p>
            <Table>
              <TableHeader>
                <TableRow>
                  {headers.slice(0, 5).map((h) => (
                    <TableHead key={h}>{h}</TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {rawRows.slice(0, 5).map((row, idx) => (
                  <TableRow key={idx}>
                    {headers.slice(0, 5).map((h) => (
                      <TableCell key={h} className="text-xs max-w-[200px] truncate">
                        {String(row[h] ?? '')}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setStep('upload')}>
              Back
            </Button>
            <Button onClick={handleValidate} loading={validating}>
              Validate &amp; Detect Duplicates
            </Button>
          </div>
        </div>
      )}

      {step === 'validate' && (
        <div className="space-y-5">
          <div className="grid gap-3 sm:grid-cols-5">
            <div className="rounded-md border border-surface-border p-3 dark:border-surface-dark-border">
              <p className="text-xs text-content-secondary">Total Rows</p>
              <p className="mt-1 text-xl font-semibold tabular-nums">{validated.length}</p>
            </div>
            <div className="rounded-md border border-surface-border p-3 dark:border-surface-dark-border">
              <p className="text-xs text-content-secondary">Valid Rows</p>
              <p className="mt-1 text-xl font-semibold tabular-nums text-emerald-600">{validCount}</p>
            </div>
            <div className="rounded-md border border-surface-border p-3 dark:border-surface-dark-border">
              <p className="text-xs text-content-secondary">Invalid Rows</p>
              <p className="mt-1 text-xl font-semibold tabular-nums text-red-600">{invalidCount}</p>
            </div>
            <div className="rounded-md border border-surface-border p-3 dark:border-surface-dark-border">
              <p className="text-xs text-content-secondary">Duplicates</p>
              <p className="mt-1 text-xl font-semibold tabular-nums text-amber-600">{duplicateCount}</p>
            </div>
            <div className="rounded-md border border-accent-200 bg-accent-50/40 p-3 dark:border-accent-900 dark:bg-accent-950/30">
              <p className="text-xs text-accent-700 dark:text-accent-300">Ready to Import</p>
              <p className="mt-1 text-xl font-semibold tabular-nums text-accent-700 dark:text-accent-300">
                {readyCount}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={skipDuplicates}
                onChange={(e) => setSkipDuplicates(e.target.checked)}
                className="rounded border-surface-border text-accent-600"
              />
              <span>Skip duplicate records automatically (Recommended)</span>
            </label>

            {(invalidCount > 0 || duplicateCount > 0) && (
              <Button
                size="sm"
                variant="outline"
                icon={<Download className="h-3.5 w-3.5" />}
                onClick={downloadErrorReport}
              >
                Download Issues Report (.xlsx)
              </Button>
            )}
          </div>

          {(invalidCount > 0 || duplicateCount > 0) && (
            <div className="max-h-60 overflow-y-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Row</TableHead>
                    <TableHead>Organization</TableHead>
                    <TableHead>Phone</TableHead>
                    <TableHead>Issue</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {validated
                    .filter((r) => !r.isValid || r.isDuplicate)
                    .slice(0, 50)
                    .map((r) => (
                      <TableRow key={r.rowNumber}>
                        <TableCell className="text-xs font-mono">#{r.rowNumber}</TableCell>
                        <TableCell className="text-xs">{r.organization_name || '—'}</TableCell>
                        <TableCell className="text-xs font-mono">{r.contact_number || '—'}</TableCell>
                        <TableCell>
                          {!r.isValid ? (
                            <Badge variant="danger">{r.errors.join(', ')}</Badge>
                          ) : (
                            <Badge variant="warning">{r.duplicateReason}</Badge>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            </div>
          )}

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setStep('map')}>
              Back
            </Button>
            <Button
              onClick={handleConfirmImport}
              loading={executeImport.isPending}
              disabled={readyCount === 0}
              icon={<FileSpreadsheet className="h-4 w-4" />}
            >
              Confirm &amp; Import {readyCount} Leads
            </Button>
          </div>
        </div>
      )}

      {step === 'done' && (
        <div className="py-6 text-center space-y-3">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <h3 className="text-base font-semibold">Import Complete</h3>
          <p className="text-xs text-content-secondary">
            Successfully persisted <strong>{importedCount}</strong> leads to Supabase.
          </p>
          {invalidCount > 0 && (
            <p className="inline-flex items-center gap-1 text-xs text-amber-600">
              <AlertCircle className="h-3.5 w-3.5" />
              {invalidCount} invalid rows were excluded and logged in the batch error report.
            </p>
          )}
          <div className="pt-2">
            <Button
              size="sm"
              onClick={() => {
                setFile(null)
                setValidated([])
                setRawRows([])
                setStep('upload')
              }}
            >
              Import Another Sheet
            </Button>
          </div>
        </div>
      )}
    </Card>
  )
}
