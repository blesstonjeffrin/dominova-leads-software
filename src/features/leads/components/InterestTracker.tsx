import { INTEREST_PERCENTAGES } from '../../../lib/constants'
import { Select } from '../../../components/ui/Select'
import { cn } from '../../../lib/utils'

interface InterestTrackerProps {
  isInterested: boolean | null
  interestPercentage: number | null
  onChangeInterested: (interested: boolean) => void
  onChangePercentage: (pct: number) => void
  disabled?: boolean
}

export function InterestTracker({
  isInterested,
  interestPercentage,
  onChangeInterested,
  onChangePercentage,
  disabled,
}: InterestTrackerProps) {
  return (
    <div className="space-y-3">
      <div className="space-y-1.5">
        <label className="block text-xs font-medium text-content-primary dark:text-content-dark-primary">
          Interested
        </label>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            disabled={disabled}
            onClick={() => onChangeInterested(true)}
            className={cn(
              'h-9 rounded-md border text-xs font-medium transition-colors',
              isInterested === true
                ? 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                : 'border-surface-border bg-white text-content-secondary hover:bg-surface-secondary dark:border-surface-dark-border dark:bg-surface-dark-secondary'
            )}
          >
            Yes — Interested
          </button>
          <button
            type="button"
            disabled={disabled}
            onClick={() => onChangeInterested(false)}
            className={cn(
              'h-9 rounded-md border text-xs font-medium transition-colors',
              isInterested === false
                ? 'border-red-500 bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-300'
                : 'border-surface-border bg-white text-content-secondary hover:bg-surface-secondary dark:border-surface-dark-border dark:bg-surface-dark-secondary'
            )}
          >
            No — Not Interested
          </button>
        </div>
      </div>

      <Select
        label="Interest Percentage"
        value={interestPercentage !== null ? String(interestPercentage) : ''}
        placeholder="Select percentage..."
        disabled={disabled}
        onChange={(e) => {
          if (e.target.value) onChangePercentage(Number(e.target.value))
        }}
        options={INTEREST_PERCENTAGES.map((p) => ({
          value: String(p),
          label: `${p}%`,
        }))}
      />
    </div>
  )
}
