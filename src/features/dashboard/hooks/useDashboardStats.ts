import { useQuery } from '@tanstack/react-query'
import { supabase } from '../../../lib/supabase'
import type { DashboardStats } from '../../../lib/types'

export function useDashboardStats(dateRange: 'all' | 'today' | 'week' | 'month' | 'year' = 'all') {
  return useQuery({
    queryKey: ['dashboard-stats', dateRange],
    queryFn: async (): Promise<DashboardStats> => {
      const now = new Date()
      let fromDate: string | null = null
      if (dateRange === 'today') {
        fromDate = now.toISOString().split('T')[0]
      } else if (dateRange === 'week') {
        const d = new Date(now)
        d.setDate(d.getDate() - 7)
        fromDate = d.toISOString()
      } else if (dateRange === 'month') {
        const d = new Date(now.getFullYear(), now.getMonth(), 1)
        fromDate = d.toISOString()
      } else if (dateRange === 'year') {
        const d = new Date(now.getFullYear(), 0, 1)
        fromDate = d.toISOString()
      }

      let leadsQuery = supabase
        .from('leads')
        .select('id, status, current_assignee_id, response_status, is_interested, sample_status, pipeline_stage, created_at')
      if (fromDate) leadsQuery = leadsQuery.gte('created_at', fromDate)

      let dealsQuery = supabase.from('deals').select('id, total_project_amount, status, closed_at')
      if (fromDate) dealsQuery = dealsQuery.gte('closed_at', fromDate)

      let paymentsQuery = supabase.from('payments').select('id, amount, verification_status, payment_type, payment_date')
      if (fromDate) paymentsQuery = paymentsQuery.gte('payment_date', fromDate.split('T')[0])

      const [
        { data: leads },
        { data: employees },
        { data: deals },
        { data: payments },
      ] = await Promise.all([
        leadsQuery,
        supabase.from('employees').select('id, status'),
        dealsQuery,
        paymentsQuery,
      ])

      const allLeads = leads || []
      const allEmps = employees || []
      const allDeals = deals || []
      const allPayments = payments || []

      const allocatedLeads = allLeads.filter((l) => l.current_assignee_id !== null).length
      const totalProjectValue = allDeals.reduce(
        (sum, d) => sum + Number(d.total_project_amount || 0),
        0
      )
      // Never treat pending/unverified payments as collected revenue
      const totalVerifiedRevenue = allPayments
        .filter((p) => p.verification_status === 'verified')
        .reduce((sum, p) => sum + Number(p.amount || 0), 0)

      const pendingVerificationAmount = allPayments
        .filter(
          (p) =>
            p.verification_status === 'submitted' ||
            p.verification_status === 'pending_verification'
        )
        .reduce((sum, p) => sum + Number(p.amount || 0), 0)

      return {
        totalLeads: allLeads.length,
        allocatedLeads,
        unallocatedLeads: allLeads.length - allocatedLeads,
        totalEmployees: allEmps.length,
        activeEmployees: allEmps.filter((e) => e.status === 'active').length,
        contactedLeads: allLeads.filter((l) => l.response_status !== null).length,
        interestedLeads: allLeads.filter((l) => l.is_interested === true).length,
        samplesSent: allLeads.filter((l) => l.sample_status === 'sent').length,
        advancePaymentsCount: allPayments.filter((p) => p.payment_type === 'advance').length,
        closedSalesCount: allDeals.length,
        totalProjectValue,
        totalVerifiedRevenue,
        pendingVerificationAmount,
        outstandingPayments: Math.max(0, totalProjectValue - totalVerifiedRevenue),
      }
    },
  })
}
