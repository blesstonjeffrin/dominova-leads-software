import { cn } from '../../lib/utils'

export interface TabItem {
  value: string
  label: string
  count?: number
}

export interface TabsProps {
  tabs: TabItem[]
  activeTab: string
  onChange: (value: string) => void
  variant?: 'underline' | 'pills'
  className?: string
}

export function Tabs({
  tabs,
  activeTab,
  onChange,
  variant = 'underline',
  className,
}: TabsProps) {
  return (
    <div
      className={cn(
        'flex items-center gap-1 overflow-x-auto',
        variant === 'underline' && 'border-b border-surface-border dark:border-surface-dark-border gap-4',
        className
      )}
    >
      {tabs.map((tab) => {
        const isActive = tab.value === activeTab
        return (
          <button
            key={tab.value}
            type="button"
            onClick={() => onChange(tab.value)}
            className={cn(
              'inline-flex items-center gap-2 whitespace-nowrap text-xs font-medium transition-all duration-150',
              variant === 'underline'
                ? cn(
                    'border-b-2 pb-2.5 pt-1',
                    isActive
                      ? 'border-accent-600 text-accent-600 dark:border-accent-400 dark:text-accent-400'
                      : 'border-transparent text-content-secondary hover:text-content-primary dark:text-content-dark-secondary dark:hover:text-content-dark-primary'
                  )
                : cn(
                    'rounded-md px-3 py-1.5',
                    isActive
                      ? 'bg-accent-50 text-accent-700 dark:bg-accent-950/60 dark:text-accent-300'
                      : 'text-content-secondary hover:bg-surface-tertiary dark:text-content-dark-secondary dark:hover:bg-surface-dark-tertiary'
                  )
            )}
          >
            <span>{tab.label}</span>
            {typeof tab.count === 'number' && (
              <span
                className={cn(
                  'rounded-full px-1.5 py-0.5 text-2xs font-semibold',
                  isActive
                    ? 'bg-accent-100 text-accent-700 dark:bg-accent-900 dark:text-accent-200'
                    : 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400'
                )}
              >
                {tab.count}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}
