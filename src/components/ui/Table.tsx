import type { ReactNode } from 'react'
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react'
import { cn } from '../../lib/utils'

export function Table({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className="w-full overflow-x-auto rounded-lg border border-surface-border bg-white dark:border-surface-dark-border dark:bg-surface-dark-secondary">
      <table className={cn('w-full border-collapse text-left text-sm', className)}>{children}</table>
    </div>
  )
}

export function TableHeader({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <thead
      className={cn(
        'border-b border-surface-border bg-surface-secondary/70 text-xs font-medium text-content-secondary dark:border-surface-dark-border dark:bg-surface-dark-tertiary/60 dark:text-content-dark-secondary',
        className
      )}
    >
      {children}
    </thead>
  )
}

export function TableBody({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <tbody className={cn('divide-y divide-surface-border dark:divide-surface-dark-border', className)}>
      {children}
    </tbody>
  )
}

export function TableRow({
  children,
  className,
  onClick,
}: {
  children: ReactNode
  className?: string
  onClick?: () => void
}) {
  return (
    <tr
      onClick={onClick}
      className={cn(
        'transition-colors hover:bg-surface-secondary/50 dark:hover:bg-surface-dark-tertiary/40',
        onClick && 'cursor-pointer',
        className
      )}
    >
      {children}
    </tr>
  )
}

export function TableHead({
  children,
  className,
  sortable = false,
  sortDirection = null,
  onSort,
}: {
  children: ReactNode
  className?: string
  sortable?: boolean
  sortDirection?: 'asc' | 'desc' | null
  onSort?: () => void
}) {
  return (
    <th
      onClick={sortable ? onSort : undefined}
      className={cn(
        'px-4 py-3 font-medium whitespace-nowrap select-none',
        sortable && 'cursor-pointer hover:text-content-primary dark:hover:text-content-dark-primary',
        className
      )}
    >
      <div className="inline-flex items-center gap-1.5">
        <span>{children}</span>
        {sortable && (
          <span className="text-content-tertiary">
            {sortDirection === 'asc' ? (
              <ArrowUp className="h-3.5 w-3.5" />
            ) : sortDirection === 'desc' ? (
              <ArrowDown className="h-3.5 w-3.5" />
            ) : (
              <ArrowUpDown className="h-3.5 w-3.5 opacity-50" />
            )}
          </span>
        )}
      </div>
    </th>
  )
}

export function TableCell({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <td className={cn('px-4 py-3 text-content-primary dark:text-content-dark-primary', className)}>
      {children}
    </td>
  )
}
