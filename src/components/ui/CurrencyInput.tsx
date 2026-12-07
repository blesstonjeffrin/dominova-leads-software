import { forwardRef, type InputHTMLAttributes } from 'react'
import { IndianRupee } from 'lucide-react'
import { cn } from '../../lib/utils'

export interface CurrencyInputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange' | 'type'> {
  value: number | string
  onChange: (value: number) => void
  currency?: string
  label?: string
  error?: string
}

export const CurrencyInput = forwardRef<HTMLInputElement, CurrencyInputProps>(
  ({ value, onChange, currency = 'INR', label, error, className, id, ...props }, ref) => {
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
        <div className="relative">
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-content-secondary dark:text-content-dark-secondary">
            {currency === 'INR' ? (
              <IndianRupee className="h-3.5 w-3.5" />
            ) : (
              <span className="text-xs font-medium">{currency}</span>
            )}
          </div>
          <input
            ref={ref}
            id={inputId}
            type="number"
            min="0"
            step="any"
            value={value}
            onChange={(e) => {
              const num = parseFloat(e.target.value)
              onChange(Number.isNaN(num) ? 0 : Math.max(0, num))
            }}
            className={cn(
              'h-9 w-full rounded-md border bg-white pl-8 pr-3 text-sm text-content-primary transition-all',
              'border-surface-border focus:border-accent-500 focus:ring-2 focus:ring-accent-500/15',
              'dark:border-surface-dark-border dark:bg-surface-dark-secondary dark:text-content-dark-primary',
              error && 'border-danger-500',
              className
            )}
            {...props}
          />
        </div>
        {error && <p className="text-xs text-danger-600 dark:text-danger-500">{error}</p>}
      </div>
    )
  }
)

CurrencyInput.displayName = 'CurrencyInput'
