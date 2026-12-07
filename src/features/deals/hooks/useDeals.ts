import { useQuery } from '@tanstack/react-query'
import { supabase } from '../../../lib/supabase'
import type { DealWithDetails, Payment } from '../../../lib/types'

export function useDeals() {
  return useQuery({
    queryKey: ['deals'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('deals')
        .select(`
          *,
          employee:employees!deals_employee_id_fkey(
            id,
            employee_code,
            profile:profiles!employees_profile_id_fkey(full_name)
          ),
          payments(*)
        `)
        .order('closed_at', { ascending: false })

      if (error) throw error

      return ((data || []) as unknown as Array<DealWithDetails & { payments: Payment[] }>).map(
        (deal) => {
          const verifiedPaid = (deal.payments || [])
            .filter((p) => p.verification_status === 'verified')
            .reduce((s, p) => s + Number(p.amount), 0)
          const pendingPaid = (deal.payments || [])
            .filter(
              (p) =>
                p.verification_status === 'submitted' ||
                p.verification_status === 'pending_verification'
            )
            .reduce((s, p) => s + Number(p.amount), 0)
          return {
            ...deal,
            verified_paid: verifiedPaid,
            pending_paid: pendingPaid,
            remaining_balance: Math.max(0, Number(deal.total_project_amount) - verifiedPaid),
          }
        }
      )
    },
  })
}
