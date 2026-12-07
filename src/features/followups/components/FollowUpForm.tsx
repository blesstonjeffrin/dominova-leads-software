import { useState, type FormEvent } from 'react'
import { useAuthStore } from '../../../stores/authStore'
import { useLeads } from '../../leads/hooks/useLeads'
import { useCreateFollowUp } from '../hooks/useFollowUps'
import { Select } from '../../../components/ui/Select'
import { DatePicker } from '../../../components/ui/DatePicker'
import { Input } from '../../../components/ui/Input'
import { Button } from '../../../components/ui/Button'

interface FollowUpFormProps {
  defaultLeadId?: string
  onSuccess: () => void
  onCancel: () => void
}

export function FollowUpForm({ defaultLeadId, onSuccess, onCancel }: FollowUpFormProps) {
  const { role, employee } = useAuthStore()
  const { data: leadsResult } = useLeads({
    per_page: 100,
    employeeId: role === 'admin' ? undefined : employee?.id,
  })
  const createMutation = useCreateFollowUp()

  const [leadId, setLeadId] = useState(defaultLeadId || '')
  const [scheduledDate, setScheduledDate] = useState(new Date().toISOString().split('T')[0])
  const [scheduledTime, setScheduledTime] = useState('11:00')
  const [reason, setReason] = useState('')
  const [notes, setNotes] = useState('')

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!leadId || !scheduledDate) return
    await createMutation.mutateAsync({
      lead_id: leadId,
      scheduled_date: scheduledDate,
      scheduled_time: scheduledTime,
      reason: reason.trim(),
      notes: notes.trim(),
    })
    onSuccess()
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {!defaultLeadId && (
        <Select
          label="Lead *"
          value={leadId}
          placeholder="Select lead..."
          onChange={(e) => setLeadId(e.target.value)}
          options={(leadsResult?.data || []).map((l) => ({
            value: l.id,
            label: l.organization_name,
          }))}
          required
        />
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <DatePicker
          label="Follow-up Date *"
          value={scheduledDate}
          onChange={(e) => setScheduledDate(e.target.value)}
          required
        />
        <Input
          label="Time"
          type="time"
          value={scheduledTime}
          onChange={(e) => setScheduledTime(e.target.value)}
        />
      </div>

      <Input
        label="Reason"
        placeholder="e.g. Discuss website quote, Demo call"
        value={reason}
        onChange={(e) => setReason(e.target.value)}
      />

      <div className="space-y-1.5">
        <label className="block text-xs font-medium text-content-primary dark:text-content-dark-primary">
          Notes
        </label>
        <textarea
          rows={3}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Additional context for the call..."
          className="w-full rounded-md border border-surface-border bg-white p-2.5 text-sm dark:border-surface-dark-border dark:bg-surface-dark-secondary"
        />
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" loading={createMutation.isPending}>
          Schedule Follow-up
        </Button>
      </div>
    </form>
  )
}
