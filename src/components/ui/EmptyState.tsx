import type { ReactNode } from 'react'
import { Button } from './Button'
import { cn } from '../../lib/utils'

export interface EmptyStateProps {
  icon: ReactNode
  title: string
  description?: string
  action?: {
    label: string
    onClick: () => void
  }
  className?: string
}

export function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center rounded-lg border border-dashed border-surface-border px-6 py-12 text-center dark:border-surface-dark-border',
        className
      )}
    >
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-surface-tertiary text-content-secondary dark:bg-surface-dark-tertiary dark:text-content-dark-secondary">
        {icon}
      </div>
      <h3 className="text-sm font-semibold text-content-primary dark:text-content-dark-primary">
        {title}
      </h3>
      {description && (
        <p className="mt-1 max-w-sm text-xs text-content-secondary dark:text-content-dark-secondary">
          {description}
        </p>
      )}
      {action && (
        <Button onClick={action.onClick} size="sm" className="mt-4">
          {action.label}
        </Button>
      )}
    </div>
  )
}
