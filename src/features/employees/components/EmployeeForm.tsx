import { useState, type FormEvent } from 'react'
import type { EmployeeWithProfile } from '../../../lib/types'
import { Input } from '../../../components/ui/Input'
import { Select } from '../../../components/ui/Select'
import { DatePicker } from '../../../components/ui/DatePicker'
import { Button } from '../../../components/ui/Button'

interface EmployeeFormProps {
  initialData?: EmployeeWithProfile | null
  managers: EmployeeWithProfile[]
  onSubmit: (data: {
    full_name: string
    username: string
    email: string
    password: string
    role: 'employee' | 'higher_official' | 'admin'
    contact_number: string
    joining_date: string
    reporting_manager_id: string
    status: 'active' | 'inactive' | 'archived'
  }) => Promise<void>
  onCancel: () => void
  loading?: boolean
}

export function EmployeeForm({
  initialData,
  managers,
  onSubmit,
  onCancel,
  loading = false,
}: EmployeeFormProps) {
  const isEditing = Boolean(initialData)
  const [fullName, setFullName] = useState(initialData?.profile?.full_name || '')
  const [username, setUsername] = useState(initialData?.profile?.username || '')
  const [email, setEmail] = useState(initialData?.profile?.email || '')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState<'employee' | 'higher_official' | 'admin'>(
    initialData?.profile?.role || 'employee'
  )
  const [contactNumber, setContactNumber] = useState(initialData?.contact_number || '')
  const [joiningDate, setJoiningDate] = useState(
    initialData?.joining_date || new Date().toISOString().split('T')[0]
  )
  const [reportingManagerId, setReportingManagerId] = useState(
    initialData?.reporting_manager_id || ''
  )
  const [status, setStatus] = useState<'active' | 'inactive' | 'archived'>(
    initialData?.status || 'active'
  )
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    if (!fullName.trim()) {
      setError('Full name is required.')
      return
    }
    const cleanUsername = username.trim().toLowerCase().replace(/\s+/g, '')
    if (!isEditing && !cleanUsername) {
      setError('Username is required for login.')
      return
    }
    if (!isEditing && password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }
    await onSubmit({
      full_name: fullName.trim(),
      username: cleanUsername,
      email: email.trim(),
      password,
      role,
      contact_number: contactNumber.trim(),
      joining_date: joiningDate,
      reporting_manager_id: reportingManagerId,
      status,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="rounded-md bg-danger-50 p-3 text-xs text-danger-700 dark:bg-red-950/30 dark:text-red-300">
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          name="full_name"
          label="Full Name *"
          placeholder="e.g. Mira Sharma"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          required
        />
        <Input
          name="username"
          label="Username (Login ID) *"
          placeholder="e.g. mira"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          helpText="Employee will sign in using this username."
          autoComplete="off"
          required={!isEditing}
        />
        {!isEditing && (
          <Input
            name="initial_password"
            label="Initial Password *"
            type="password"
            placeholder="Minimum 6 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            helpText="Share securely with the employee; they can change it after login."
            autoComplete="new-password"
            required
          />
        )}
        <Input
          name="email"
          label="Email / Gmail (Optional)"
          type="email"
          placeholder="mira@gmail.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={isEditing}
        />
        <Input
          name="contact_number"
          label="Contact Number"
          placeholder="+91 98765 43210"
          value={contactNumber}
          onChange={(e) => setContactNumber(e.target.value)}
        />
        <DatePicker
          label="Joining Date *"
          value={joiningDate}
          onChange={(e) => setJoiningDate(e.target.value)}
          required
        />
        <Select
          label="Role"
          value={role}
          onChange={(e) => setRole(e.target.value as 'employee' | 'higher_official' | 'admin')}
          options={[
            { value: 'employee', label: 'Employee' },
            { value: 'higher_official', label: 'Higher Official' },
            { value: 'admin', label: 'Admin' },
          ]}
        />
        <Select
          label="Reporting Manager"
          value={reportingManagerId}
          onChange={(e) => setReportingManagerId(e.target.value)}
          placeholder="None / Direct to Admin"
          options={managers
            .filter((m) => m.id !== initialData?.id)
            .map((m) => ({
              value: m.id,
              label: `${m.profile?.full_name} (${m.employee_code})`,
            }))}
        />
        <Select
          label="Account Status"
          value={status}
          onChange={(e) => setStatus(e.target.value as 'active' | 'inactive' | 'archived')}
          options={[
            { value: 'active', label: 'Active' },
            { value: 'inactive', label: 'Inactive' },
            { value: 'archived', label: 'Archived' },
          ]}
        />
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" loading={loading}>
          {isEditing ? 'Save Changes' : 'Create Employee'}
        </Button>
      </div>
    </form>
  )
}
