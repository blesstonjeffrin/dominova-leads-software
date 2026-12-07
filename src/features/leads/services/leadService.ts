import { supabase } from '../../../lib/supabase'
import type {
  Lead,
  LeadActivityLog,
  LeadAssignment,
  LeadFilters,
  LeadNote,
  LeadWithDetails,
  PaginatedResult,
  ServiceCatalogItem,
} from '../../../lib/types'

export const leadService = {
  async fetchLeads(filters: LeadFilters & { employeeId?: string }): Promise<PaginatedResult<LeadWithDetails>> {
    const page = filters.page || 1
    const perPage = filters.per_page || 25
    const from = (page - 1) * perPage
    const to = from + perPage - 1

    let query = supabase
      .from('leads')
      .select(
        `
        *,
        assignee:employees!leads_current_assignee_id_fkey(
          id,
          employee_code,
          profile:profiles!employees_profile_id_fkey(full_name, email, avatar_url)
        ),
        import_batch:lead_import_batches(id, project_name, file_name),
        services:lead_services(
          id,
          service_id,
          custom_service_name,
          service:service_catalog(id, name, slug)
        )
      `,
        { count: 'exact' }
      )
      .order('updated_at', { ascending: false })
      .order('id', { ascending: true })
      .range(from, to)

    if (filters.employeeId) {
      query = query.eq('current_assignee_id', filters.employeeId)
    } else if (filters.assignee_id) {
      if (filters.assignee_id === 'unallocated') {
        query = query.is('current_assignee_id', null)
      } else {
        query = query.eq('current_assignee_id', filters.assignee_id)
      }
    }

    if (filters.status && filters.status !== 'all') {
      query = query.eq('status', filters.status)
    }
    if (filters.pipeline_stage && filters.pipeline_stage !== 'all') {
      query = query.eq('pipeline_stage', filters.pipeline_stage)
    }
    if (filters.response_status && filters.response_status !== 'all') {
      query = query.eq('response_status', filters.response_status)
    }
    if (filters.batch_id) {
      query = query.eq('import_batch_id', filters.batch_id)
    }
    if (filters.date_from) {
      query = query.gte('created_at', filters.date_from)
    }
    if (filters.date_to) {
      query = query.lte('created_at', `${filters.date_to}T23:59:59`)
    }
    if (filters.search && filters.search.trim()) {
      const q = filters.search.trim()
      query = query.or(`organization_name.ilike.%${q}%,contact_number.ilike.%${q}%`)
    }

    const { data, error, count } = await query
    if (error) throw error

    const total = count || 0
    return {
      data: (data || []) as unknown as LeadWithDetails[],
      total,
      page,
      per_page: perPage,
      total_pages: Math.max(1, Math.ceil(total / perPage)),
    }
  },

  async fetchLead(id: string): Promise<LeadWithDetails> {
    const { data, error } = await supabase
      .from('leads')
      .select(`
        *,
        assignee:employees!leads_current_assignee_id_fkey(
          id,
          employee_code,
          profile:profiles!employees_profile_id_fkey(full_name, email, avatar_url)
        ),
        import_batch:lead_import_batches(id, project_name, file_name),
        services:lead_services(
          id,
          service_id,
          custom_service_name,
          service:service_catalog(id, name, slug)
        )
      `)
      .eq('id', id)
      .single()

    if (error) throw error
    return data as unknown as LeadWithDetails
  },

  async updateLead(
    id: string,
    updates: Partial<Lead>,
    performedBy: string,
    previousLead?: Partial<Lead>
  ) {
    const { data, error } = await supabase
      .from('leads')
      .update(updates)
      .eq('id', id)
      .select()
      .single()

    if (error) throw error

    // Log significant field changes
    const logEntries: Array<{
      lead_id: string
      performed_by: string
      action: string
      field_changed: string
      old_value: string | null
      new_value: string | null
    }> = []

    for (const [key, val] of Object.entries(updates)) {
      const prev = previousLead ? previousLead[key as keyof Lead] : undefined
      if (prev !== val) {
        logEntries.push({
          lead_id: id,
          performed_by: performedBy,
          action: `${key}_updated`,
          field_changed: key,
          old_value: prev !== undefined && prev !== null ? String(prev) : null,
          new_value: val !== undefined && val !== null ? String(val) : null,
        })
      }
    }

    if (logEntries.length > 0) {
      await supabase.from('lead_activity_logs').insert(logEntries)
    }

    return data as Lead
  },

  async fetchLeadNotes(leadId: string): Promise<LeadNote[]> {
    const { data, error } = await supabase
      .from('lead_notes')
      .select(`
        *,
        employee:employees!lead_notes_employee_id_fkey(
          id,
          profile:profiles!employees_profile_id_fkey(full_name)
        )
      `)
      .eq('lead_id', leadId)
      .order('is_pinned', { ascending: false })
      .order('created_at', { ascending: false })

    if (error) throw error
    return (data || []) as unknown as LeadNote[]
  },

  async addLeadNote(leadId: string, employeeId: string, content: string) {
    const { data, error } = await supabase
      .from('lead_notes')
      .insert({ lead_id: leadId, employee_id: employeeId, content })
      .select()
      .single()
    if (error) throw error
    return data as LeadNote
  },

  async togglePinNote(noteId: string, isPinned: boolean) {
    const { error } = await supabase
      .from('lead_notes')
      .update({ is_pinned: !isPinned })
      .eq('id', noteId)
    if (error) throw error
  },

  async fetchLeadActivity(leadId: string): Promise<LeadActivityLog[]> {
    const { data, error } = await supabase
      .from('lead_activity_logs')
      .select('*, performer:profiles!lead_activity_logs_performed_by_fkey(full_name)')
      .eq('lead_id', leadId)
      .order('created_at', { ascending: false })
      .limit(50)

    if (error) throw error
    return (data || []) as unknown as LeadActivityLog[]
  },

  async fetchServiceCatalog(): Promise<ServiceCatalogItem[]> {
    const { data, error } = await supabase
      .from('service_catalog')
      .select('*')
      .eq('is_active', true)
      .order('sort_order', { ascending: true })
    if (error) throw error
    return (data || []) as ServiceCatalogItem[]
  },

  async syncLeadServices(
    leadId: string,
    selectedServiceIds: string[],
    customServiceName?: string,
    otherServiceId?: string
  ) {
    await supabase.from('lead_services').delete().eq('lead_id', leadId)

    if (selectedServiceIds.length === 0) return

    const rows = selectedServiceIds.map((serviceId) => ({
      lead_id: leadId,
      service_id: serviceId,
      custom_service_name:
        serviceId === otherServiceId ? customServiceName || null : null,
    }))

    const { error } = await supabase.from('lead_services').insert(rows)
    if (error) throw error
  },

  async fetchUnallocatedLeads(limit = 500, batchId?: string): Promise<Lead[]> {
    let query = supabase
      .from('leads')
      .select('*')
      .is('current_assignee_id', null)
      .order('created_at', { ascending: true })
      .limit(limit)

    if (batchId) {
      query = query.eq('import_batch_id', batchId)
    }

    const { data, error } = await query
    if (error) throw error
    return (data || []) as Lead[]
  },

  async allocateLeads(leadIds: string[], employeeId: string): Promise<number> {
    const { data, error } = await supabase.rpc('allocate_leads_tx', {
      p_lead_ids: leadIds,
      p_employee_id: employeeId,
    })
    if (error) throw error
    return Number(data || 0)
  },

  async reassignLead(leadId: string, newEmployeeId: string) {
    const { error } = await supabase.rpc('reassign_lead_tx', {
      p_lead_id: leadId,
      p_new_employee_id: newEmployeeId,
    })
    if (error) throw error
  },

  async fetchAllocationHistory(): Promise<LeadAssignment[]> {
    const { data, error } = await supabase
      .from('lead_assignments')
      .select(`
        *,
        lead:leads(id, organization_name, contact_number),
        employee:employees!lead_assignments_employee_id_fkey(
          id,
          employee_code,
          profile:profiles!employees_profile_id_fkey(full_name)
        ),
        previous_employee:employees!lead_assignments_previous_employee_id_fkey(
          id,
          employee_code,
          profile:profiles!employees_profile_id_fkey(full_name)
        )
      `)
      .order('assigned_at', { ascending: false })
      .limit(50)

    if (error) throw error
    return (data || []) as unknown as LeadAssignment[]
  },
}
