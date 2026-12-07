import { useEffect, useRef, useState } from 'react'
import { Check, ChevronDown, Search, X } from 'lucide-react'
import { cn } from '../../lib/utils'

export interface MultiSelectOption {
  value: string
  label: string
}

export interface MultiSelectProps {
  options: MultiSelectOption[]
  selected: string[]
  onChange: (selected: string[]) => void
  placeholder?: string
  label?: string
  error?: string
  searchable?: boolean
  className?: string
}

export function MultiSelect({
  options,
  selected,
  onChange,
  placeholder = 'Select options...',
  label,
  error,
  searchable = true,
  className,
}: MultiSelectProps) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const filtered = options.filter((opt) =>
    opt.label.toLowerCase().includes(query.toLowerCase())
  )

  const toggleOption = (val: string) => {
    if (selected.includes(val)) {
      onChange(selected.filter((v) => v !== val))
    } else {
      onChange([...selected, val])
    }
  }

  return (
    <div ref={containerRef} className={cn('relative w-full space-y-1.5', className)}>
      {label && (
        <label className="block text-xs font-medium text-content-primary dark:text-content-dark-primary">
          {label}
        </label>
      )}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={cn(
          'flex min-h-[36px] w-full items-center justify-between gap-2 rounded-md border bg-white px-3 py-1.5 text-left text-sm transition-all',
          'border-surface-border hover:border-zinc-300 dark:border-surface-dark-border dark:bg-surface-dark-secondary',
          error && 'border-danger-500'
        )}
      >
        <div className="flex flex-wrap gap-1.5">
          {selected.length === 0 ? (
            <span className="text-content-tertiary dark:text-content-dark-tertiary">
              {placeholder}
            </span>
          ) : (
            selected.map((val) => {
              const opt = options.find((o) => o.value === val)
              return (
                <span
                  key={val}
                  className="inline-flex items-center gap-1 rounded bg-accent-50 px-2 py-0.5 text-xs font-medium text-accent-700 dark:bg-accent-950/60 dark:text-accent-300"
                >
                  {opt?.label ?? val}
                  <span
                    role="button"
                    tabIndex={0}
                    onClick={(e) => {
                      e.stopPropagation()
                      toggleOption(val)
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.stopPropagation()
                        toggleOption(val)
                      }
                    }}
                    className="hover:text-accent-900 dark:hover:text-white"
                  >
                    <X className="h-3 w-3" />
                  </span>
                </span>
              )
            })
          )}
        </div>
        <ChevronDown className="h-4 w-4 shrink-0 text-content-tertiary" />
      </button>

      {open && (
        <div className="absolute z-40 mt-1 w-full rounded-lg border border-surface-border bg-white shadow-lg animate-fade-in dark:border-surface-dark-border dark:bg-surface-dark-secondary">
          {searchable && (
            <div className="border-b border-surface-border p-2 dark:border-surface-dark-border">
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-content-tertiary" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Filter..."
                  className="h-8 w-full rounded bg-surface-secondary pl-8 pr-2 text-xs text-content-primary placeholder:text-content-tertiary focus:outline-none dark:bg-surface-dark-tertiary dark:text-content-dark-primary"
                />
              </div>
            </div>
          )}
          <div className="max-h-52 overflow-y-auto p-1">
            {filtered.length === 0 ? (
              <p className="px-3 py-2 text-xs text-content-secondary">No matches</p>
            ) : (
              filtered.map((opt) => {
                const isSelected = selected.includes(opt.value)
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => toggleOption(opt.value)}
                    className="flex w-full items-center justify-between rounded px-2.5 py-1.5 text-left text-xs hover:bg-surface-secondary dark:hover:bg-surface-dark-tertiary"
                  >
                    <span className="text-content-primary dark:text-content-dark-primary">
                      {opt.label}
                    </span>
                    {isSelected && <Check className="h-3.5 w-3.5 text-accent-600" />}
                  </button>
                )
              })
            )}
          </div>
        </div>
      )}
      {error && <p className="text-xs text-danger-600">{error}</p>}
    </div>
  )
}
