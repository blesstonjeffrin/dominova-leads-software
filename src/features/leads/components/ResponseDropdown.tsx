import { RESPONSE_STATUSES } from '../../../lib/constants'
import type { ResponseStatus } from '../../../lib/types'
import { Select } from '../../../components/ui/Select'

interface ResponseDropdownProps {
  value: ResponseStatus | null
  onChange: (value: ResponseStatus) => void
  disabled?: boolean
}

export function ResponseDropdown({ value, onChange, disabled }: ResponseDropdownProps) {
  return (
    <Select
      label="Client Response"
      value={value || ''}
      placeholder="Select response..."
      disabled={disabled}
      onChange={(e) => {
        if (e.target.value) onChange(e.target.value as ResponseStatus)
      }}
      options={RESPONSE_STATUSES.map((s) => ({ value: s.value, label: s.label }))}
    />
  )
}
