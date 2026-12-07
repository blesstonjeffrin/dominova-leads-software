import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { supabase } from '../../../lib/supabase'
import type { LeadWithDetails, PipelineStage } from '../../../lib/types'
import { useAuthStore } from '../../../stores/authStore'

export function usePipeline(employeeFilter?: string) {
  const { role, employee } = useAuthStore()
  const isAdmin = role === 'admin'

  return useQuery({
    queryKey: ['pipeline-leads', role, employee?.id, employeeFilter],
    queryFn: async () => {
      let query = supabase
        .from('leads')
        .select(`
          *,
          assignee:employees!leads_current_assignee_id_fkey(
            id,
            employee_code,
            profile:profiles!employees_profile_id_fkey(full_name, email, avatar_url)
          )
        `)
        .order('updated_at', { ascending: false })
        .limit(300)

      if (!isAdmin && employee?.id) {
        query = query.eq('current_assignee_id', employee.id)
      } else if (employeeFilter) {
        query = query.eq('current_assignee_id', employeeFilter)
      }

      const { data, error } = await query
      if (error) throw error
      return (data || []) as unknown as LeadWithDetails[]
    },
  })
}

export function useMovePipelineStage() {
  const qc = useQueryClient()
  const user = useAuthStore((s) => s.user)

  return useMutation({
    mutationFn: async ({
      leadId,
      fromStage,
      toStage,
    }: {
      leadId: string
      fromStage: PipelineStage
      toStage: PipelineStage
    }) => {
      const statusUpdate =
        toStage === 'closed_won'
          ? 'closed_won'
          : toStage === 'closed_lost'
          ? 'closed_lost'
          : undefined

      const { error } = await supabase
        .from('leads')
        .update({
          pipeline_stage: toStage,
          ...(statusUpdate ? { status: statusUpdate } : {}),
        })
        .eq('id', leadId)

      if (error) throw error

      await supabase.from('lead_activity_logs').insert({
        lead_id: leadId,
        performed_by: user?.id,
        action: 'pipeline_stage_changed',
        field_changed: 'pipeline_stage',
        old_value: fromStage,
        new_value: toStage,
      })
    },
    onSuccess: () => {
      toast.success('Pipeline stage updated')
      qc.invalidateQueries({ queryKey: ['pipeline-leads'] })
      qc.invalidateQueries({ queryKey: ['leads'] })
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Failed to move lead')
    },
  })
}
