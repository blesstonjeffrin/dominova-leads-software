import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import {
  employeeService,
  type CreateEmployeeInput,
  type UpdateEmployeeInput,
} from '../services/employeeService'

export function useEmployees(statusFilter = 'all') {
  return useQuery({
    queryKey: ['employees', statusFilter],
    queryFn: () => employeeService.fetchEmployees(statusFilter),
  })
}

export function useEmployee(id: string | undefined) {
  return useQuery({
    queryKey: ['employee', id],
    enabled: Boolean(id),
    queryFn: () => employeeService.fetchEmployee(id!),
  })
}

export function useEmployeeStats(id: string | undefined) {
  return useQuery({
    queryKey: ['employee-stats', id],
    enabled: Boolean(id),
    queryFn: () => employeeService.fetchEmployeeStats(id!),
  })
}

export function useCreateEmployee() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input: CreateEmployeeInput) => employeeService.createEmployee(input),
    onSuccess: () => {
      toast.success('Employee account created')
      qc.invalidateQueries({ queryKey: ['employees'] })
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Failed to create employee')
    },
  })
}

export function useUpdateEmployee() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({
      id,
      profileId,
      input,
    }: {
      id: string
      profileId: string
      input: UpdateEmployeeInput
    }) => employeeService.updateEmployee(id, profileId, input),
    onSuccess: (_data, vars) => {
      toast.success('Employee updated')
      qc.invalidateQueries({ queryKey: ['employees'] })
      qc.invalidateQueries({ queryKey: ['employee', vars.id] })
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Failed to update employee')
    },
  })
}

export function useSetEmployeeStatus() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({
      id,
      profileId,
      status,
    }: {
      id: string
      profileId: string
      status: 'active' | 'inactive' | 'archived'
    }) => employeeService.setEmployeeStatus(id, profileId, status),
    onSuccess: () => {
      toast.success('Employee status updated')
      qc.invalidateQueries({ queryKey: ['employees'] })
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Failed to update status')
    },
  })
}

export function useDeleteEmployee() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => employeeService.deleteEmployeeSafe(id),
    onSuccess: () => {
      toast.success('Employee deleted')
      qc.invalidateQueries({ queryKey: ['employees'] })
    },
    onError: (err: Error) => {
      toast.error(err.message)
    },
  })
}
