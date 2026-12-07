import type { ReactNode } from 'react'
import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import { cn } from '../../lib/utils'

export interface MetricCardProps {
  label: string
  value: string | number
  icon?: ReactNode
  trend?: {
    value: string
    positive: boolean
  }
  subtitle?: string
  className?: string
}

export function MetricCard({
  label,
  value,
  icon,
  trend,
  subtitle,
  className,
}: MetricCardProps) {
  return (
    <div
      className={cn(
        'rounded-lg border border-surface-border bg-white p-4 shadow-xs transition-all hover:border-zinc-300 dark:border-surface-dark-border dark:bg-surface-dark-secondary dark:hover:border-zinc-700',
        className
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-content-secondary dark:text-content-dark-secondary">
          {label}
        </span>
        {icon && (
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-accent-50 text-accent-600 dark:bg-accent-950/60 dark:text-accent-400">
            {icon}
          </div>
        )}
      </div>
      <div className="mt-2 flex items-baseline justify-between gap-2">
        <span className="text-2xl font-semibold tracking-tight tabular-nums text-content-primary dark:text-content-dark-primary">
          {value}
        </span>
        {trend && (
          <span
            className={cn(
              'inline-flex items-center gap-0.5 text-xs font-medium',
              trend.positive ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'
            )}
          >
            {trend.positive ? (
              <ArrowUpRight className="h-3.5 w-3.5" />
            ) : (
              <ArrowDownRight className="h-3.5 w-3.5" />
            )}
            {trend.value}
          </span>
        )}
      </div>
      {subtitle && (
        <p className="mt-1 text-2xs text-content-tertiary dark:text-content-dark-tertiary">
          {subtitle}
        </p>
      )}
    </div>
  )
}
