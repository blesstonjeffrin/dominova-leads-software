import { useEffect, useState } from 'react'
import { Check } from 'lucide-react'
import { CurrencyInput } from '../../../components/ui/CurrencyInput'
import { Button } from '../../../components/ui/Button'
import { formatDateTime } from '../../../lib/utils'

interface PriceInputProps {
  value: number | null
  quotedDate: string | null
  onSave: (amount: number) => void
  disabled?: boolean
}

export function PriceInput({ value, quotedDate, onSave, disabled }: PriceInputProps) {
  const [amount, setAmount] = useState<number>(value ?? 0)

  useEffect(() => {
    setAmount(value ?? 0)
  }, [value])

  return (
    <div className="space-y-1.5">
      <div className="flex items-end gap-2">
        <CurrencyInput
          label="Price Mentioned (INR)"
          value={amount || ''}
          onChange={setAmount}
          placeholder="e.g. 15000"
          disabled={disabled}
        />
        <Button
          size="md"
          variant="outline"
          disabled={disabled || amount <= 0}
          icon={<Check className="h-3.5 w-3.5" />}
          onClick={() => onSave(amount)}
        >
          Save
        </Button>
      </div>
      {quotedDate && (
        <p className="text-2xs text-content-secondary dark:text-content-dark-secondary">
          Last quoted on {formatDateTime(quotedDate)}
        </p>
      )}
    </div>
  )
}
