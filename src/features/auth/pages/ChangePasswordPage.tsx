import { useState, type FormEvent } from 'react'
import toast from 'react-hot-toast'
import { Key } from 'lucide-react'
import { PageHeader } from '../../../components/layout/PageHeader'
import { Card } from '../../../components/ui/Card'
import { Input } from '../../../components/ui/Input'
import { Button } from '../../../components/ui/Button'
import { Badge } from '../../../components/ui/Badge'
import { useAuth } from '../hooks/useAuth'
import { ROLES } from '../../../lib/constants'

export function ChangePasswordPage() {
  const { profile, employee, role, updatePassword } = useAuth()
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (newPassword.length < 8) {
      toast.error('Password must be at least 8 characters')
      return
    }
    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match')
      return
    }
    setLoading(true)
    try {
      await updatePassword(newPassword)
      toast.success('Password updated successfully')
      setNewPassword('')
      setConfirmPassword('')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to update password')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl space-y-6">
      <PageHeader title="My Profile" description="Manage your account details and password." />

      <Card header={<h3 className="text-sm font-semibold">Account Information</h3>}>
        <dl className="grid gap-4 sm:grid-cols-2 text-sm">
          <div>
            <dt className="text-xs text-content-secondary dark:text-content-dark-secondary">Full Name</dt>
            <dd className="mt-0.5 font-medium">{profile?.full_name || '—'}</dd>
          </div>
          <div>
            <dt className="text-xs text-content-secondary dark:text-content-dark-secondary">Email</dt>
            <dd className="mt-0.5 font-medium">{profile?.email || '—'}</dd>
          </div>
          <div>
            <dt className="text-xs text-content-secondary dark:text-content-dark-secondary">Role</dt>
            <dd className="mt-1">
              <Badge variant="info">{role ? ROLES[role] : 'User'}</Badge>
            </dd>
          </div>
          {employee && (
            <div>
              <dt className="text-xs text-content-secondary dark:text-content-dark-secondary">Employee ID</dt>
              <dd className="mt-0.5 font-mono text-xs font-medium">{employee.employee_code}</dd>
            </div>
          )}
        </dl>
      </Card>

      <Card header={<h3 className="text-sm font-semibold">Change Password</h3>}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            name="new-password"
            label="New Password"
            type="password"
            placeholder="Minimum 8 characters"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            autoComplete="new-password"
            required
          />
          <Input
            name="confirm-password"
            label="Confirm New Password"
            type="password"
            placeholder="Re-enter new password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            autoComplete="new-password"
            required
          />
          <Button type="submit" loading={loading} icon={<Key className="h-4 w-4" />}>
            Update Password
          </Button>
        </form>
      </Card>
    </div>
  )
}
