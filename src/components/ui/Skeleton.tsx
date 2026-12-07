import { cn } from '../../lib/utils'

export interface SkeletonProps {
  variant?: 'text' | 'circle' | 'rect' | 'card' | 'table-row'
  width?: string
  height?: string
  count?: number
  className?: string
}

export function Skeleton({
  variant = 'text',
  width,
  height,
  count = 1,
  className,
}: SkeletonProps) {
  const items = Array.from({ length: count })

  if (variant === 'table-row') {
    return (
      <div className="space-y-2.5">
        {items.map((_, i) => (
          <div
            key={i}
            className="flex items-center gap-4 rounded-md border border-surface-border p-3 dark:border-surface-dark-border"
          >
            <div className="skeleton h-4 w-1/4" />
            <div className="skeleton h-4 w-1/5" />
            <div className="skeleton h-4 w-1/6" />
            <div className="skeleton h-4 w-1/6 ml-auto" />
          </div>
        ))}
      </div>
    )
  }

  if (variant === 'card') {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((_, i) => (
          <div
            key={i}
            className="rounded-lg border border-surface-border bg-white p-5 space-y-3 dark:border-surface-dark-border dark:bg-surface-dark-secondary"
          >
            <div className="skeleton h-4 w-24" />
            <div className="skeleton h-7 w-32" />
            <div className="skeleton h-3 w-20" />
          </div>
        ))}
      </div>
    )
  }

  return (
    <>
      {items.map((_, i) => (
        <div
          key={i}
          style={{ width, height }}
          className={cn(
            'skeleton',
            variant === 'circle' && 'rounded-full h-9 w-9',
            variant === 'text' && 'h-4 w-full',
            variant === 'rect' && 'h-24 w-full rounded-lg',
            className
          )}
        />
      ))}
    </>
  )
}
