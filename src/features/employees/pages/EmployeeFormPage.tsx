import { ArrowLeft } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { PageHeader } from '../../../components/layout/PageHeader'
import { Card } from '../../../components/ui/Card'
import { Button } from '../../../components/ui/Button'
import { EmployeeForm } from '../components/EmployeeForm'
import { useCreateEmployee, useEmployees } from '../hooks/useEmployees'

export function EmployeeFormPage() {
  const navigate = useNavigate()
  const { data: employees = [] } = useEmployees('active')
  const createMutation = useCreateEmployee()

  return (
    <div className="max-w-3xl">
      <PageHeader
        title="Add New Employee"
        description="Provision an individual login account and assign a reporting manager."
        breadcrumb={
          <Button
            variant="ghost"
            size="sm"
            icon={<ArrowLeft className="h-4 w-4" />}
            onClick={() => navigate('/admin/employees')}
          >
            Back to Employees
          </Button>
        }
      />
      <Card>
        <EmployeeForm
          managers={employees}
          loading={createMutation.isPending}
          onCancel={() => navigate('/admin/employees')}
          onSubmit={async (formData) => {
            await createMutation.mutateAsync(formData)
            navigate('/admin/employees')
          }}
        />
      </Card>
    </div>
  )
}
