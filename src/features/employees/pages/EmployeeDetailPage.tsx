import { useState } from 'react'
import { ArrowLeft, Edit, UserCheck, UserPlus, UserX } from 'lucide-react'
import { useNavigate, useParams } from 'react-router-dom'
import { Button } from '../../../components/ui/Button'
import { Skeleton } from '../../../components/ui/Skeleton'
import { Select } from '../../../components/ui/Select'
import { Modal } from '../../../components/ui/Modal'
import { PageHeader } from '../../../components/layout/PageHeader'
import { EmployeeProfile } from '../components/EmployeeProfile'
import { EmployeeForm } from '../components/EmployeeForm'
import {
  useEmployee,
  useEmployees,
  useEmployeeStats,
  useSetEmployeeStatus,
  useUpdateEmployee,
} from '../hooks/useEmployees'

export function EmployeeDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [editOpen, setEditOpen] = useState(false)

  const { data: employee, isLoading: empLoading } = useEmployee(id)
  const { data: allEmployees = [] } = useEmployees('all')
  const { data: stats, isLoading: statsLoading } = useEmployeeStats(id)
  const updateMutation = useUpdateEmployee()
  const statusMutation = useSetEmployeeStatus()

  if (empLoading || statsLoading) {
    return (
      <div className="space-y-4">
        <Skeleton variant="rect" height="120px" />
        <Skeleton variant="card" count={4} />
      </div>
    )
  }

  if (!employee || !stats) {
    return (
      <div className="space-y-4">
        <Button
          variant="outline"
          size="sm"
          icon={<ArrowLeft className="h-4 w-4" />}
          onClick={() => navigate('/admin/employees')}
        >
          All Employees
        </Button>
        <p className="text-sm text-content-secondary">Employee not found.</p>
      </div>
    )
  }

  return (
    <div>
      <PageHeader
        title={employee.profile?.full_name || 'Employee Profile'}
        description={`${employee.employee_code}${
          employee.profile?.username ? ` · @${employee.profile.username}` : ''
        }`}
        breadcrumb={
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Button
              variant="outline"
              size="sm"
              icon={<ArrowLeft className="h-4 w-4" />}
              onClick={() => navigate('/admin/employees')}
            >
              All Employees
            </Button>
            {allEmployees.length > 1 && (
              <div className="w-60">
                <Select
                  size="sm"
                  value={employee.id}
                  onChange={(e) => {
                    if (e.target.value) navigate(`/admin/employees/${e.target.value}`)
                  }}
                  options={allEmployees.map((emp) => ({
                    value: emp.id,
                    label: `${emp.profile?.full_name || emp.employee_code} (${emp.employee_code})`,
                  }))}
                />
              </div>
            )}
          </div>
        }
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              icon={<Edit className="h-3.5 w-3.5" />}
              onClick={() => setEditOpen(true)}
            >
              Edit
            </Button>
            <Button
              size="sm"
              variant="outline"
              icon={
                employee.status === 'active' ? (
                  <UserX className="h-3.5 w-3.5" />
                ) : (
                  <UserCheck className="h-3.5 w-3.5" />
                )
              }
              loading={statusMutation.isPending}
              onClick={() =>
                statusMutation.mutate({
                  id: employee.id,
                  profileId: employee.profile_id,
                  status: employee.status === 'active' ? 'inactive' : 'active',
                })
              }
            >
              {employee.status === 'active' ? 'Deactivate' : 'Reactivate'}
            </Button>
            <Button
              size="sm"
              icon={<UserPlus className="h-3.5 w-3.5" />}
              onClick={() => navigate('/admin/allocation')}
            >
              Allocate Leads
            </Button>
          </div>
        }
      />

      <EmployeeProfile employee={employee} stats={stats} />

      <Modal
        isOpen={editOpen}
        onClose={() => setEditOpen(false)}
        title="Edit Employee"
        size="lg"
      >
        <EmployeeForm
          initialData={employee}
          managers={allEmployees}
          loading={updateMutation.isPending}
          onCancel={() => setEditOpen(false)}
          onSubmit={async (formData) => {
            await updateMutation.mutateAsync({
              id: employee.id,
              profileId: employee.profile_id,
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
            setEditOpen(false)
          }}
        />
      </Modal>
    </div>
  )
}
