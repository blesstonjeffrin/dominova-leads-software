import { supabase } from '../../../lib/supabase'
import type { EmployeeWithProfile } from '../../../lib/types'

export interface CreateEmployeeInput {
  full_name: string
  username: string
  email?: string
  password: string
  role?: 'employee' | 'higher_official' | 'admin'
  contact_number?: string
  joining_date: string
  reporting_manager_id?: string | null
  status?: 'active' | 'inactive' | 'archived'
}

export interface UpdateEmployeeInput {
  full_name?: string
  username?: string
  contact_number?: string
  joining_date?: string
  reporting_manager_id?: string | null
  status?: 'active' | 'inactive' | 'archived'
  role?: 'employee' | 'higher_official' | 'admin'
}

export const employeeService = {
  async fetchEmployees(statusFilter?: string): Promise<EmployeeWithProfile[]> {
    let query = supabase
      .from('employees')
      .select(`
        *,
        profile:profiles!employees_profile_id_fkey(*)
      `)
      .order('created_at', { ascending: false })

    if (statusFilter && statusFilter !== 'all') {
      query = query.eq('status', statusFilter)
    }

    const { data, error } = await query
    if (error) throw error

    const employees = (data || []) as unknown as EmployeeWithProfile[]

    // Build lookup map for reporting managers in memory (avoids PostgREST self-join hint issues)
    const empMap = new Map(employees.map((e) => [e.id, e]))

    // Fetch lead counts per employee
    const { data: leadCounts } = await supabase
      .from('leads')
      .select('current_assignee_id, status')
      .not('current_assignee_id', 'is', null)

    const countMap = new Map<string, { assigned: number; active: number; converted: number }>()
    for (const row of leadCounts || []) {
      const id = row.current_assignee_id as string
      const entry = countMap.get(id) || { assigned: 0, active: 0, converted: 0 }
      entry.assigned += 1
      if (row.status === 'allocated' || row.status === 'in_progress') entry.active += 1
      if (row.status === 'closed_won') entry.converted += 1
      countMap.set(id, entry)
    }

    return employees.map((emp) => {
      const c = countMap.get(emp.id) || { assigned: 0, active: 0, converted: 0 }
      const mgr = emp.reporting_manager_id ? empMap.get(emp.reporting_manager_id) : undefined
      return {
        ...emp,
        reporting_manager: mgr
          ? {
              id: mgr.id,
              employee_code: mgr.employee_code,
              profile: {
                full_name: mgr.profile?.full_name || '',
                email: mgr.profile?.email || null,
              },
            }
          : null,
        assigned_count: c.assigned,
        active_count: c.active,
        converted_count: c.converted,
      }
    })
  },

  async fetchEmployee(id: string): Promise<EmployeeWithProfile> {
    const { data, error } = await supabase
      .from('employees')
      .select(`
        *,
        profile:profiles!employees_profile_id_fkey(*)
      `)
      .eq('id', id)
      .single()

    if (error) throw error
    const emp = data as unknown as EmployeeWithProfile

    if (emp.reporting_manager_id) {
      const { data: mgrData } = await supabase
        .from('employees')
        .select('id, employee_code, profile:profiles!employees_profile_id_fkey(full_name, email)')
        .eq('id', emp.reporting_manager_id)
        .maybeSingle()

      if (mgrData) {
        emp.reporting_manager = mgrData as unknown as EmployeeWithProfile['reporting_manager']
      }
    }

    return emp
  },

  async createEmployee(input: CreateEmployeeInput) {
    const { data, error } = await supabase.functions.invoke('create-employee', {
      body: input,
    })
    if (error) throw new Error(error.message || 'Failed to create employee')
    if (data?.error) throw new Error(data.error)
    return data
  },

  async updateEmployee(id: string, profileId: string, input: UpdateEmployeeInput) {
    const { error: empErr } = await supabase
      .from('employees')
      .update({
        contact_number: input.contact_number ?? null,
        joining_date: input.joining_date,
        reporting_manager_id: input.reporting_manager_id || null,
        status: input.status,
      })
      .eq('id', id)

    if (empErr) throw empErr

    if (input.full_name || input.username !== undefined || input.role || input.status) {
      const profileUpdate: Record<string, unknown> = {}
      if (input.full_name) profileUpdate.full_name = input.full_name
      if (input.username !== undefined) profileUpdate.username = input.username || null
      if (input.role) profileUpdate.role = input.role
      if (input.status) profileUpdate.is_active = input.status === 'active'

      const { error: profErr } = await supabase
        .from('profiles')
        .update(profileUpdate)
        .eq('id', profileId)
      if (profErr) throw profErr
    }

    await supabase.from('audit_logs').insert({
      action: 'employee_updated',
      entity_type: 'employees',
      entity_id: id,
      new_values: input as Record<string, unknown>,
    })
  },

  async setEmployeeStatus(id: string, profileId: string, status: 'active' | 'inactive' | 'archived') {
    const { error: empErr } = await supabase
      .from('employees')
      .update({ status })
      .eq('id', id)
    if (empErr) throw empErr

    const { error: profErr } = await supabase
      .from('profiles')
      .update({ is_active: status === 'active' })
      .eq('id', profileId)
    if (profErr) throw profErr

    await supabase.from('audit_logs').insert({
      action: `employee_${status}`,
      entity_type: 'employees',
      entity_id: id,
      new_values: { status },
    })
  },

  async deleteEmployeeSafe(id: string) {
    const [{ count: leadsCount }, { count: dealsCount }, { count: paymentsCount }] =
      await Promise.all([
        supabase.from('leads').select('*', { count: 'exact', head: true }).eq('current_assignee_id', id),
        supabase.from('deals').select('*', { count: 'exact', head: true }).eq('employee_id', id),
        supabase.from('payments').select('*', { count: 'exact', head: true }).eq('submitted_by', id),
      ])

    if ((leadsCount || 0) > 0 || (dealsCount || 0) > 0 || (paymentsCount || 0) > 0) {
      throw new Error(
        'Cannot delete employee with assigned leads, deals, or payment history. Deactivate or archive instead.'
      )
    }

    const { error } = await supabase.from('employees').delete().eq('id', id)
    if (error) throw error
  },

  async fetchEmployeeStats(employeeId: string) {
    const [{ data: leads }, { data: deals }, { data: followups }] = await Promise.all([
      supabase.from('leads').select('id, status, response_status, is_interested, pipeline_stage').eq('current_assignee_id', employeeId),
      supabase.from('deals').select('id, total_project_amount, status').eq('employee_id', employeeId),
      supabase.from('follow_ups').select('id, status').eq('employee_id', employeeId),
    ])

    const allLeads = leads || []
    const allDeals = deals || []
    const allFollowups = followups || []

    return {
      assignedLeads: allLeads.length,
      activeLeads: allLeads.filter((l) => l.status === 'allocated' || l.status === 'in_progress').length,
      contactedLeads: allLeads.filter((l) => l.response_status !== null).length,
      interestedLeads: allLeads.filter((l) => l.is_interested === true).length,
      convertedLeads: allLeads.filter((l) => l.status === 'closed_won').length,
      dealsClosed: allDeals.length,
      totalProjectValue: allDeals.reduce((sum, d) => sum + Number(d.total_project_amount || 0), 0),
      completedFollowUps: allFollowups.filter((f) => f.status === 'completed').length,
      pendingFollowUps: allFollowups.filter((f) => f.status === 'pending').length,
    }
  },
}
