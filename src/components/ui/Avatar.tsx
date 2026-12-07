import { cn, getInitials } from '../../lib/utils'

export interface AvatarProps {
  src?: string | null
  name: string
  size?: 'xs' | 'sm' | 'md' | 'lg'
  status?: 'online' | 'offline' | 'away'
  className?: string
}

const sizeClasses = {
  xs: 'h-6 w-6 text-2xs',
  sm: 'h-8 w-8 text-xs',
  md: 'h-9 w-9 text-xs',
  lg: 'h-12 w-12 text-sm',
}

const statusClasses = {
  online: 'bg-emerald-500',
  offline: 'bg-zinc-400',
  away: 'bg-amber-500',
}

export function Avatar({ src, name, size = 'md', status, className }: AvatarProps) {
  return (
    <div className={cn('relative inline-flex shrink-0', className)}>
      {src ? (
        <img
          src={src}
          alt={name}
          className={cn('rounded-full object-cover', sizeClasses[size])}
        />
      ) : (
        <div
          className={cn(
            'flex items-center justify-center rounded-full bg-accent-100 font-semibold text-accent-700 dark:bg-accent-900/50 dark:text-accent-300',
            sizeClasses[size]
          )}
        >
          {getInitials(name)}
        </div>
      )}
      {status && (
        <span
          className={cn(
            'absolute bottom-0 right-0 block h-2.5 w-2.5 rounded-full ring-2 ring-white dark:ring-surface-dark-secondary',
            statusClasses[status]
          )}
        />
      )}
    </div>
  )
}
