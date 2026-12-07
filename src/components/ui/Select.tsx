import { forwardRef, type SelectHTMLAttributes } from 'react'
import { ChevronDown } from 'lucide-react'
import { cn } from '../../lib/utils'

export interface SelectOption {
  value: string
  label: string
  disabled?: boolean
}

export interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'size'> {
  label?: string
  error?: string
  options: readonly SelectOption[]
  placeholder?: string
  size?: 'sm' | 'md'
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, error, options, placeholder, size = 'md', className, id, ...props }, ref) => {
    const selectId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined)

    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label
            htmlFor={selectId}
            className="block text-xs font-medium text-content-primary dark:text-content-dark-primary"
          >
            {label}
          </label>
        )}
        <div className="relative">
          <select
            ref={ref}
            id={selectId}
            className={cn(
              'w-full appearance-none rounded-md border bg-white text-content-primary transition-all duration-150 pr-8',
              'border-surface-border focus:border-accent-500 focus:ring-2 focus:ring-accent-500/15',
              'dark:bg-surface-dark-secondary dark:border-surface-dark-border dark:text-content-dark-primary dark:focus:border-accent-400',
              'disabled:opacity-50 disabled:cursor-not-allowed',
              size === 'sm' ? 'h-8 px-2.5 text-xs' : 'h-9 px-3 text-sm',
              error && 'border-danger-500 focus:border-danger-500 focus:ring-danger-500/15',
              className
            )}
            {...props}
          >
            {placeholder && (
              <option value="">{placeholder}</option>
            )}
            {options.map((opt) => (
              <option key={opt.value} value={opt.value} disabled={opt.disabled}>
                {opt.label}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-content-tertiary dark:text-content-dark-tertiary" />
        </div>
        {error && <p className="text-xs text-danger-600 dark:text-danger-500">{error}</p>}
      </div>
    )
  }
)

Select.displayName = 'Select'
