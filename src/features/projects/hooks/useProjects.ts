import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { supabase } from '../../../lib/supabase'
import type { FinancialAdjustment, Project, ProjectProgress, ProjectStatus } from '../../../lib/types'

export function useProjects() {
  return useQuery({
    queryKey: ['projects'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('projects')
        .select(`
          *,
          employee:employees!projects_employee_id_fkey(
            id,
            employee_code,
            profile:profiles!employees_profile_id_fkey(full_name)
          )
        `)
        .order('created_at', { ascending: false })
      if (error) throw error
      return (data || []) as unknown as Project[]
    },
  })
}

export function useProject(id: string | undefined) {
  return useQuery({
    queryKey: ['project', id],
    enabled: Boolean(id),
    queryFn: async () => {
      const { data, error } = await supabase
        .from('projects')
        .select(`
          *,
          employee:employees!projects_employee_id_fkey(
            id,
            employee_code,
            profile:profiles!employees_profile_id_fkey(full_name)
          )
        `)
        .eq('id', id!)
        .single()
      if (error) throw error
      return data as unknown as Project
    },
  })
}

export function useProjectProgress(projectId: string | undefined) {
  return useQuery({
    queryKey: ['project-progress', projectId],
    enabled: Boolean(projectId),
    queryFn: async () => {
      const { data, error } = await supabase
        .from('project_progress')
        .select('*, updater:profiles!project_progress_updated_by_fkey(full_name)')
        .eq('project_id', projectId!)
        .order('created_at', { ascending: false })
      if (error) throw error
      return (data || []) as unknown as ProjectProgress[]
    },
  })
}

export function useFinancialAdjustments(projectId?: string) {
  return useQuery({
    queryKey: ['financial-adjustments', projectId],
    queryFn: async () => {
      let query = supabase
        .from('financial_adjustments')
        .select(`
          *,
          project:projects(id, organization_name, completion_percentage, status),
          employee:employees!financial_adjustments_employee_id_fkey(
            id,
            employee_code,
            profile:profiles!employees_profile_id_fkey(full_name)
          )
        `)
        .order('created_at', { ascending: false })

      if (projectId) query = query.eq('project_id', projectId)
      const { data, error } = await query
      if (error) throw error
      return (data || []) as unknown as FinancialAdjustment[]
    },
  })
}

export function useUpdateProjectProgress() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({
      projectId,
      percentage,
      status,
      notes,
    }: {
      projectId: string
      percentage: number
      status: ProjectStatus
      notes?: string
    }) => {
      const { error } = await supabase.rpc('update_project_progress_tx', {
        p_project_id: projectId,
        p_new_percentage: percentage,
        p_new_status: status,
        p_notes: notes || null,
      })
      if (error) throw error
    },
    onSuccess: (_d, vars) => {
      toast.success('Project progress updated')
      qc.invalidateQueries({ queryKey: ['projects'] })
      qc.invalidateQueries({ queryKey: ['project', vars.projectId] })
      qc.invalidateQueries({ queryKey: ['project-progress', vars.projectId] })
      qc.invalidateQueries({ queryKey: ['financial-adjustments'] })
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Failed to update project')
    },
  })
}
