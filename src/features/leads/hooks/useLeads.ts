import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import type { Lead, LeadFilters } from '../../../lib/types'
import { leadService } from '../services/leadService'
import { useAuthStore } from '../../../stores/authStore'

export function useLeads(filters: LeadFilters & { employeeId?: string }) {
  return useQuery({
    queryKey: ['leads', filters],
    queryFn: () => leadService.fetchLeads(filters),
  })
}

export function useLead(id: string | undefined) {
  return useQuery({
    queryKey: ['lead', id],
    enabled: Boolean(id),
    queryFn: () => leadService.fetchLead(id!),
  })
}

export function useUpdateLead() {
  const qc = useQueryClient()
  const user = useAuthStore((s) => s.user)

  return useMutation({
    mutationFn: ({
      id,
      updates,
      previousLead,
    }: {
      id: string
      updates: Partial<Lead>
      previousLead?: Partial<Lead>
    }) => leadService.updateLead(id, updates, user?.id || '', previousLead),
    onSuccess: (_data, vars) => {
      toast.success('Lead updated')
      qc.invalidateQueries({ queryKey: ['leads'] })
      qc.invalidateQueries({ queryKey: ['lead', vars.id] })
      qc.invalidateQueries({ queryKey: ['lead-activity', vars.id] })
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Failed to update lead')
    },
  })
}

export function useLeadNotes(leadId: string | undefined) {
  return useQuery({
    queryKey: ['lead-notes', leadId],
    enabled: Boolean(leadId),
    queryFn: () => leadService.fetchLeadNotes(leadId!),
  })
}

export function useAddLeadNote(leadId: string) {
  const qc = useQueryClient()
  const employee = useAuthStore((s) => s.employee)

  return useMutation({
    mutationFn: (content: string) => {
      if (!employee?.id) throw new Error('Employee profile required to add notes')
      return leadService.addLeadNote(leadId, employee.id, content)
    },
    onSuccess: () => {
      toast.success('Note added')
      qc.invalidateQueries({ queryKey: ['lead-notes', leadId] })
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Failed to add note')
    },
  })
}

export function useLeadActivity(leadId: string | undefined) {
  return useQuery({
    queryKey: ['lead-activity', leadId],
    enabled: Boolean(leadId),
    queryFn: () => leadService.fetchLeadActivity(leadId!),
  })
}

export function useServiceCatalog() {
  return useQuery({
    queryKey: ['service-catalog'],
    queryFn: () => leadService.fetchServiceCatalog(),
  })
}
