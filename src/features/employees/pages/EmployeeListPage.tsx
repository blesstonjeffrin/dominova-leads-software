import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AlertCircle, Plus, RefreshCw, Users } from 'lucide-react'
import type { EmployeeWithProfile } from '../../../lib/types'
import { PageHeader } from '../../../components/layout/PageHeader'
import { Button } from '../../../components/ui/Button'
import { SearchInput } from '../../../components/ui/SearchInput'
import { Tabs } from '../../../components/ui/Tabs'
import { Skeleton } from '../../../components/ui/Skeleton'
import { EmptyState } from '../../../components/ui/EmptyState'
import { Modal } from '../../../components/ui/Modal'
import { ConfirmDialog } from '../../../components/ui/ConfirmDialog'
import { Card } from '../../../components/ui/Card'
import { Avatar } from '../../../components/ui/Avatar'
import { Badge } from '../../../components/ui/Badge'
import { EmployeeTable } from '../components/EmployeeTable'
import { EmployeeForm } from '../components/EmployeeForm'
import {
  useDeleteEmployee,
  useEmployees,
  useSetEmployeeStatus,
  useUpdateEmployee,
} from '../hooks/useEmployees'

export function EmployeeListPage() {
  const navigate = useNavigate()
  const [statusTab, setStatusTab] = useState('all')
  const [search, setSearch] = useState('')
  const [editingEmployee, setEditingEmployee] = useState<EmployeeWithProfile | null>(null)
  const [deletingEmployee, setDeletingEmployee] = useState<EmployeeWithProfile | null>(null)

  const { data: employees = [], isLoading, isError, error, refetch, isFetching } = useEmployees(statusTab)
  const updateMutation = useUpdateEmployee()
  const statusMutation = useSetEmployeeStatus()
  const deleteMutation = useDeleteEmployee()

  const filtered = employees.filter((e) => {
    if (!search.trim()) return true
    const q = search.toLowerCase()
    return (
      e.profile?.full_name?.toLowerCase().includes(q) ||
      e.profile?.username?.toLowerCase().includes(q) ||
      e.profile?.email?.toLowerCase().includes(q) ||
      e.employee_code.toLowerCase().includes(q) ||
      (e.contact_number || '').includes(q)
    )
  })

  return (
    <div className="space-y-4">
      <PageHeader
        title="Employees"
        description={`Showing ${filtered.length} of ${employees.length} employee account(s).`}
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              icon={<RefreshCw className={`h-3.5 w-3.5 ${isFetching ? 'animate-spin' : ''}`} />}
              onClick={() => refetch()}
            >
              Refresh
            </Button>
            <Button
              size="sm"
              icon={<Plus className="h-4 w-4" />}
              onClick={() => navigate('/admin/employees/new')}
            >
              Add Employee
            </Button>
          </div>
        }
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Tabs
          activeTab={statusTab}
          onChange={setStatusTab}
          tabs={[
            { value: 'all', label: 'All' },
            { value: 'active', label: 'Active' },
            { value: 'inactive', label: 'Inactive' },
            { value: 'archived', label: 'Archived' },
          ]}
        />
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search name, username, ID..."
          className="sm:w-64"
        />
      </div>

      {isError && (
        <div className="flex items-center gap-2 rounded-md border border-danger-500/30 bg-danger-50 p-3 text-xs text-danger-700 dark:bg-red-950/30 dark:text-red-300">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>
            Failed to load employees: {error instanceof Error ? error.message : 'Unknown error'}
          </span>
        </div>
      )}

      {isLoading ? (
        <Skeleton variant="table-row" count={5} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Users className="h-5 w-5" />}
          title="No employees found"
          description={
            search.trim()
              ? 'Try clearing your search or switching the status tab.'
              : 'Create an employee account to start allocating leads.'
          }
          action={{
            label: 'Add Employee',
            onClick: () => navigate('/admin/employees/new'),
          }}
        />
      ) : (
        <>
          <div className="hidden md:block">
            <EmployeeTable
              employees={filtered}
              onEdit={(emp) => setEditingEmployee(emp)}
              onStatusChange={(emp, status) =>
                statusMutation.mutate({ id: emp.id, profileId: emp.profile_id, status })
              }
              onDelete={(emp) => setDeletingEmployee(emp)}
            />
          </div>

          <div className="grid gap-3 md:hidden">
            {filtered.map((emp) => (
              <Card
                key={emp.id}
                hoverable
                onClick={() => navigate(`/admin/employees/${emp.id}`)}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar name={emp.profile?.full_name || 'Employee'} size="md" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">
                        {emp.profile?.full_name}
                      </p>
                      <p className="truncate text-xs text-content-secondary">
                        {emp.employee_code}
                        {emp.profile?.username ? ` · @${emp.profile.username}` : ''}
                      </p>
                    </div>
                  </div>
                  <Badge
                    variant={
                      emp.status === 'active'
                        ? 'success'
                        : emp.status === 'inactive'
                        ? 'warning'
                        : 'default'
                    }
                    dot
                  >
                    {emp.status}
                  </Badge>
                </div>
                <div className="mt-3 flex items-center justify-between text-xs text-content-secondary">
                  <span>Assigned: {emp.assigned_count ?? 0}</span>
                  <span>Active: {emp.active_count ?? 0}</span>
                  <span className="text-emerald-600 font-medium">
                    Converted: {emp.converted_count ?? 0}
                  </span>
                </div>
              </Card>
            ))}
          </div>
        </>
      )}

      <Modal
        isOpen={Boolean(editingEmployee)}
        onClose={() => setEditingEmployee(null)}
        title="Edit Employee"
        size="lg"
      >
        {editingEmployee && (
          <EmployeeForm
            initialData={editingEmployee}
            managers={employees}
            loading={updateMutation.isPending}
            onCancel={() => setEditingEmployee(null)}
            onSubmit={async (formData) => {
              await updateMutation.mutateAsync({
                id: editingEmployee.id,
                profileId: editingEmployee.profile_id,
                input: {
                  full_name: formData.full_name,
                  username: formData.username,
                  contact_number: formData.contact_number,
                  joining_date: formData.joining_date,
                  reporting_manager_id: formData.reporting_manager_id || null,
                  status: formData.status,
                  role: formData.role,
                },
              })
              setEditingEmployee(null)
            }}
          />
        )}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deletingEmployee)}
        onClose={() => setDeletingEmployee(null)}
        title="Delete Employee"
        message={`Are you sure you want to delete ${deletingEmployee?.profile?.full_name}? Employees with assigned leads, deals, or payments cannot be deleted and must be deactivated instead.`}
        confirmText="Delete"
        loading={deleteMutation.isPending}
        onConfirm={async () => {
          if (!deletingEmployee) return
          await deleteMutation.mutateAsync(deletingEmployee.id)
          setDeletingEmployee(null)
        }}
      />
    </div>
  )
}
