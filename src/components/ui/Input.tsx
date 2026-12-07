import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react'
import { cn } from '../../lib/utils'

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label?: string
  error?: string
  helpText?: string
  icon?: ReactNode
  rightElement?: ReactNode
  size?: 'sm' | 'md'
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, helpText, icon, rightElement, size = 'md', className, id, ...props }, ref) => {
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
          {icon && (
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-content-tertiary dark:text-content-dark-tertiary">
              {icon}
            </div>
          )}
          <input
            ref={ref}
            id={inputId}
            className={cn(
              'w-full rounded-md border bg-white text-content-primary placeholder:text-content-tertiary transition-all duration-150',
              'border-surface-border focus:border-accent-500 focus:ring-2 focus:ring-accent-500/15',
              'dark:bg-surface-dark-secondary dark:border-surface-dark-border dark:text-content-dark-primary dark:placeholder:text-content-dark-tertiary dark:focus:border-accent-400',
              'disabled:opacity-50 disabled:cursor-not-allowed',
              size === 'sm' ? 'h-8 px-2.5 text-xs' : 'h-9 px-3 text-sm',
              Boolean(icon) && (size === 'sm' ? 'pl-8' : 'pl-9'),
              Boolean(rightElement) && 'pr-9',
              error && 'border-danger-500 focus:border-danger-500 focus:ring-danger-500/15',
              className
            )}
            {...props}
          />
          {rightElement && (
            <div className="absolute inset-y-0 right-0 flex items-center pr-2.5">
              {rightElement}
            </div>
          )}
        </div>
        {error && <p className="text-xs text-danger-600 dark:text-danger-500">{error}</p>}
        {!error && helpText && (
          <p className="text-xs text-content-secondary dark:text-content-dark-secondary">{helpText}</p>
        )}
      </div>
    )
  }
)

Input.displayName = 'Input'
