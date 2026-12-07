import { useQuery } from '@tanstack/react-query'
import { supabase } from '../../../lib/supabase'
import type { PerformanceMetrics } from '../../../lib/types'
import { useAuthStore } from '../../../stores/authStore'

export function usePerformance() {
  const { role, employee } = useAuthStore()
  const isAdminOrOfficial = role === 'admin' || role === 'higher_official'

  return useQuery({
    queryKey: ['performance', role, employee?.id],
    queryFn: async (): Promise<PerformanceMetrics[]> => {
      let empQuery = supabase
        .from('employees')
        .select('id, employee_code, profile:profiles!employees_profile_id_fkey(full_name)')
        .eq('status', 'active')

      if (!isAdminOrOfficial && employee?.id) {
        empQuery = empQuery.eq('id', employee.id)
      }

      const [{ data: emps }, { data: leads }, { data: deals }, { data: payments }, { data: followups }] =
        await Promise.all([
          empQuery,
          supabase.from('leads').select('current_assignee_id, response_status, is_interested, status'),
          supabase.from('deals').select('employee_id, total_project_amount'),
          supabase.from('payments').select('submitted_by, amount, verification_status'),
          supabase.from('follow_ups').select('employee_id, status'),
        ])

      const allLeads = leads || []
      const allDeals = deals || []
      const allPayments = payments || []
      const allFollowups = followups || []

      return ((emps || []) as unknown as Array<{
        id: string
        employee_code: string
        profile: { full_name: string }
      }>)
        .map((emp) => {
          const empLeads = allLeads.filter((l) => l.current_assignee_id === emp.id)
          const empDeals = allDeals.filter((d) => d.employee_id === emp.id)
          const empVerifiedRevenue = allPayments
            .filter((p) => p.submitted_by === emp.id && p.verification_status === 'verified')
            .reduce((s, p) => s + Number(p.amount || 0), 0)
          const empFollowupsDone = allFollowups.filter(
            (f) => f.employee_id === emp.id && f.status === 'completed'
          ).length
          const assigned = empLeads.length
          const closed = empDeals.length

          return {
            employeeId: emp.id,
            employeeCode: emp.employee_code,
            employeeName: emp.profile?.full_name || emp.employee_code,
            leadsAssigned: assigned,
            leadsContacted: empLeads.filter((l) => l.response_status !== null).length,
            interestedLeads: empLeads.filter((l) => l.is_interested === true).length,
            followUpsCompleted: empFollowupsDone,
            dealsClosed: closed,
            totalProjectValue: empDeals.reduce(
              (s, d) => s + Number(d.total_project_amount || 0),
              0
            ),
            verifiedRevenue: empVerifiedRevenue,
            conversionRate: assigned > 0 ? (closed / assigned) * 100 : 0,
          }
        })
        .sort((a, b) => b.verifiedRevenue - a.verifiedRevenue)
    },
  })
}
