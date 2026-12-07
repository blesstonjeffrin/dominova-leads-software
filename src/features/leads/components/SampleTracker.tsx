import { CheckCircle2, Circle } from 'lucide-react'
import type { SampleStatus } from '../../../lib/types'
import { cn, formatDateTime } from '../../../lib/utils'

interface SampleTrackerProps {
  status: SampleStatus
  sentDate: string | null
  onChange: (status: SampleStatus) => void
  disabled?: boolean
}

export function SampleTracker({ status, sentDate, onChange, disabled }: SampleTrackerProps) {
  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-medium text-content-primary dark:text-content-dark-primary">
        Sample Status
      </label>
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          disabled={disabled}
          onClick={() => onChange('sent')}
          className={cn(
            'flex h-9 items-center justify-center gap-1.5 rounded-md border text-xs font-medium transition-colors',
            status === 'sent'
              ? 'border-accent-500 bg-accent-50 text-accent-700 dark:bg-accent-950/50 dark:text-accent-300'
              : 'border-surface-border bg-white text-content-secondary hover:bg-surface-secondary dark:border-surface-dark-border dark:bg-surface-dark-secondary'
          )}
        >
          <CheckCircle2 className="h-3.5 w-3.5" />
          Sample Sent
        </button>
        <button
          type="button"
          disabled={disabled}
          onClick={() => onChange('not_sent')}
          className={cn(
            'flex h-9 items-center justify-center gap-1.5 rounded-md border text-xs font-medium transition-colors',
            status === 'not_sent'
              ? 'border-zinc-400 bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200'
              : 'border-surface-border bg-white text-content-secondary hover:bg-surface-secondary dark:border-surface-dark-border dark:bg-surface-dark-secondary'
          )}
        >
          <Circle className="h-3.5 w-3.5" />
          Sample Not Sent
        </button>
      </div>
      {status === 'sent' && sentDate && (
        <p className="text-2xs text-content-secondary dark:text-content-dark-secondary">
          Sent on {formatDateTime(sentDate)}
        </p>
      )}
    </div>
  )
}
