import { useEffect, useRef, useState } from 'react'
import { Loader2, Search, X } from 'lucide-react'
import { cn } from '../../lib/utils'

export interface SearchInputProps {
  value?: string
  onChange?: (value: string) => void
  onSearch?: (value: string) => void
  placeholder?: string
  loading?: boolean
  debounceMs?: number
  className?: string
}

export function SearchInput({
  value: controlledValue,
  onChange,
  onSearch,
  placeholder = 'Search...',
  loading = false,
  debounceMs = 300,
  className,
}: SearchInputProps) {
  const [internal, setInternal] = useState(controlledValue ?? '')
  const onSearchRef = useRef(onSearch)
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  useEffect(() => {
    onSearchRef.current = onSearch
  }, [onSearch])

  useEffect(() => {
    if (controlledValue !== undefined && controlledValue !== internal) {
      setInternal(controlledValue)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [controlledValue])

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [])

  const handleChange = (val: string) => {
    setInternal(val)
    onChange?.(val)
    if (onSearchRef.current) {
      if (timerRef.current) clearTimeout(timerRef.current)
      timerRef.current = setTimeout(() => {
        onSearchRef.current?.(val)
      }, debounceMs)
    }
  }

  return (
    <div className={cn('relative w-full', className)}>
      <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-content-tertiary dark:text-content-dark-tertiary">
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
      </div>
      <input
        type="text"
        value={internal}
        onChange={(e) => handleChange(e.target.value)}
        placeholder={placeholder}
        className={cn(
          'h-9 w-full rounded-md border border-surface-border bg-white pl-9 pr-8 text-sm text-content-primary placeholder:text-content-tertiary transition-all',
          'focus:border-accent-500 focus:ring-2 focus:ring-accent-500/15',
          'dark:border-surface-dark-border dark:bg-surface-dark-secondary dark:text-content-dark-primary dark:placeholder:text-content-dark-tertiary'
        )}
      />
      {internal && (
        <button
          type="button"
          onClick={() => handleChange('')}
          className="absolute inset-y-0 right-0 flex items-center pr-2.5 text-content-tertiary hover:text-content-primary dark:text-content-dark-tertiary"
          aria-label="Clear search"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  )
}
