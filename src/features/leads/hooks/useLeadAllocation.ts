import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { supabase } from '../../../lib/supabase'
import { leadService } from '../services/leadService'

export function useUnallocatedLeads(batchId?: string) {
  return useQuery({
    queryKey: ['unallocated-leads', batchId || 'all'],
    queryFn: () => leadService.fetchUnallocatedLeads(500, batchId || undefined),
  })
}

export function useAllocationStats(batchId?: string) {
  return useQuery({
    queryKey: ['allocation-stats', batchId || 'all'],
    queryFn: async () => {
      let totalQ = supabase.from('leads').select('*', { count: 'exact', head: true })
      let unallocQ = supabase
        .from('leads')
        .select('*', { count: 'exact', head: true })
        .is('current_assignee_id', null)

      if (batchId) {
        totalQ = totalQ.eq('import_batch_id', batchId)
        unallocQ = unallocQ.eq('import_batch_id', batchId)
      }

      const [{ count: total }, { count: unallocated }, { data: setting }] = await Promise.all([
        totalQ,
        unallocQ,
        supabase.from('application_settings').select('value').eq('key', 'allocation_limit').maybeSingle(),
      ])
      const totalCount = total || 0
      const unallocCount = unallocated || 0
      const maxBatch = setting?.value ? Number(setting.value) : 200
      return {
        total: totalCount,
        unallocated: unallocCount,
        allocated: totalCount - unallocCount,
        allocationLimit: Number.isNaN(maxBatch) ? 200 : maxBatch,
      }
    },
  })
}

export function useAllocationHistory() {
  return useQuery({
    queryKey: ['allocation-history'],
    queryFn: () => leadService.fetchAllocationHistory(),
  })
}

export function useAllocateLeads() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ leadIds, employeeId }: { leadIds: string[]; employeeId: string }) =>
      leadService.allocateLeads(leadIds, employeeId),
    onSuccess: (count) => {
      toast.success(`Allocated ${count} lead(s) successfully`)
      qc.invalidateQueries({ queryKey: ['leads'] })
      qc.invalidateQueries({ queryKey: ['unallocated-leads'] })
      qc.invalidateQueries({ queryKey: ['allocation-stats'] })
      qc.invalidateQueries({ queryKey: ['allocation-history'] })
      qc.invalidateQueries({ queryKey: ['employees'] })
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Allocation failed')
    },
  })
}

export function useReassignLead() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ leadId, newEmployeeId }: { leadId: string; newEmployeeId: string }) =>
      leadService.reassignLead(leadId, newEmployeeId),
    onSuccess: () => {
      toast.success('Lead reassigned')
      qc.invalidateQueries({ queryKey: ['leads'] })
      qc.invalidateQueries({ queryKey: ['allocation-history'] })
      qc.invalidateQueries({ queryKey: ['employees'] })
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Reassignment failed')
    },
  })
}
