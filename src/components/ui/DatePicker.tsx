import { forwardRef, type InputHTMLAttributes } from 'react'
import { cn } from '../../lib/utils'

export interface DatePickerProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string
  error?: string
}

export const DatePicker = forwardRef<HTMLInputElement, DatePickerProps>(
  ({ label, error, className, id, ...props }, ref) => {
    const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined)

    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-xs font-medium text-content-primary dark:text-content-dark-primary"
          >
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          type="date"
          className={cn(
            'h-9 w-full rounded-md border bg-white px-3 text-sm text-content-primary transition-all',
            'border-surface-border focus:border-accent-500 focus:ring-2 focus:ring-accent-500/15',
            'dark:border-surface-dark-border dark:bg-surface-dark-secondary dark:text-content-dark-primary',
            error && 'border-danger-500',
            className
          )}
          {...props}
        />
        {error && <p className="text-xs text-danger-600">{error}</p>}
      </div>
    )
  }
)

DatePicker.displayName = 'DatePicker'
