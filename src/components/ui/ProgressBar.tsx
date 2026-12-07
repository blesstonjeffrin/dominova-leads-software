import { cn } from '../../lib/utils'

export interface ProgressBarProps {
  value: number
  variant?: 'default' | 'success' | 'warning' | 'danger'
  showLabel?: boolean
  size?: 'sm' | 'md'
  className?: string
}

const fillClasses = {
  default: 'bg-accent-600 dark:bg-accent-500',
  success: 'bg-emerald-500',
  warning: 'bg-amber-500',
  danger: 'bg-red-500',
}

export function ProgressBar({
  value,
  variant = 'default',
  showLabel = false,
  size = 'sm',
  className,
}: ProgressBarProps) {
  const clamped = Math.min(100, Math.max(0, value))

  return (
    <div className={cn('flex items-center gap-2.5 w-full', className)}>
      <div
        className={cn(
          'flex-1 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800',
          size === 'sm' ? 'h-1.5' : 'h-2.5'
        )}
      >
        <div
          className={cn('h-full rounded-full transition-all duration-300', fillClasses[variant])}
          style={{ width: `${clamped}%` }}
        />
      </div>
      {showLabel && (
        <span className="text-xs font-medium tabular-nums text-content-secondary dark:text-content-dark-secondary">
          {clamped}%
        </span>
      )}
    </div>
  )
}
