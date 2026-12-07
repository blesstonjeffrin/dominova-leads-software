import type { ReactNode } from 'react'
import { cn } from '../../lib/utils'

export interface CardProps {
  children: ReactNode
  className?: string
  header?: ReactNode
  footer?: ReactNode
  padding?: 'none' | 'sm' | 'md' | 'lg'
  hoverable?: boolean
  onClick?: () => void
}

const paddingClasses = {
  none: '',
  sm: 'p-3.5',
  md: 'p-5',
  lg: 'p-6',
}

export function Card({
  children,
  className,
  header,
  footer,
  padding = 'md',
  hoverable = false,
  onClick,
}: CardProps) {
  return (
    <div
      onClick={onClick}
      className={cn(
        'rounded-lg border border-surface-border bg-white shadow-xs dark:border-surface-dark-border dark:bg-surface-dark-secondary dark:shadow-dark-xs',
        hoverable &&
          'transition-all duration-150 hover:border-zinc-300 hover:shadow-sm dark:hover:border-zinc-700',
        onClick && 'cursor-pointer',
        className
      )}
    >
      {header && (
        <div className="border-b border-surface-border px-5 py-3.5 dark:border-surface-dark-border">
          {header}
        </div>
      )}
      <div className={paddingClasses[padding]}>{children}</div>
      {footer && (
        <div className="border-t border-surface-border px-5 py-3 bg-surface-secondary/50 rounded-b-lg dark:border-surface-dark-border dark:bg-surface-dark-tertiary/40">
          {footer}
        </div>
      )}
    </div>
  )
}
