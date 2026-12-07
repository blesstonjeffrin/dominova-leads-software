import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { supabase } from '../../../lib/supabase'
import type { FollowUp, FollowUpStatus } from '../../../lib/types'
import { useAuthStore } from '../../../stores/authStore'

export function useFollowUps(statusFilter?: string) {
  const { role, employee } = useAuthStore()
  const isAdmin = role === 'admin'

  return useQuery({
    queryKey: ['followups', role, employee?.id, statusFilter],
    queryFn: async () => {
      let query = supabase
        .from('follow_ups')
        .select(`
          *,
          lead:leads(id, organization_name, contact_number, pipeline_stage),
          employee:employees!follow_ups_employee_id_fkey(
            id,
            employee_code,
            profile:profiles!employees_profile_id_fkey(full_name)
          )
        `)
        .order('scheduled_date', { ascending: true })

      if (!isAdmin && employee?.id) {
        query = query.eq('employee_id', employee.id)
      }

      const today = new Date().toISOString().split('T')[0]
      if (statusFilter === 'today') {
        query = query.eq('scheduled_date', today).in('status', ['pending', 'rescheduled'])
      } else if (statusFilter === 'upcoming') {
        query = query.gt('scheduled_date', today).in('status', ['pending', 'rescheduled'])
      } else if (statusFilter === 'overdue') {
        query = query.lt('scheduled_date', today).in('status', ['pending', 'rescheduled', 'overdue'])
      } else if (statusFilter && statusFilter !== 'all') {
        query = query.eq('status', statusFilter)
      }

      const { data, error } = await query
      if (error) throw error
      return (data || []) as unknown as FollowUp[]
    },
  })
}

export function useCreateFollowUp() {
  const qc = useQueryClient()
  const employee = useAuthStore((s) => s.employee)

  return useMutation({
    mutationFn: async (input: {
      lead_id: string
      scheduled_date: string
      scheduled_time?: string
      reason?: string
      notes?: string
    }) => {
      if (!employee?.id) throw new Error('Employee record required to schedule follow-ups')
      const { data, error } = await supabase
        .from('follow_ups')
        .insert({
          ...input,
          employee_id: employee.id,
          scheduled_time: input.scheduled_time || null,
          status: 'pending',
        })
        .select()
        .single()
      if (error) throw error
      return data as FollowUp
    },
    onSuccess: () => {
      toast.success('Follow-up scheduled')
      qc.invalidateQueries({ queryKey: ['followups'] })
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Failed to schedule follow-up')
    },
  })
}

export function useUpdateFollowUpStatus() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({
      id,
      status,
      scheduled_date,
    }: {
      id: string
      status: FollowUpStatus
      scheduled_date?: string
    }) => {
      const updates: Record<string, unknown> = { status }
      if (status === 'completed') updates.completed_at = new Date().toISOString()
      if (scheduled_date) updates.scheduled_date = scheduled_date

      const { error } = await supabase.from('follow_ups').update(updates).eq('id', id)
      if (error) throw error
    },
    onSuccess: () => {
      toast.success('Follow-up updated')
      qc.invalidateQueries({ queryKey: ['followups'] })
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Failed to update follow-up')
    },
  })
}
