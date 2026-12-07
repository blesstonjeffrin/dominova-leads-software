import { useState, type FormEvent } from 'react'
import { useAuthStore } from '../../../stores/authStore'
import { useLeads } from '../../leads/hooks/useLeads'
import { useSubmitAdvancePayment } from '../hooks/usePayments'
import { PAYMENT_METHODS } from '../../../lib/constants'
import type { PaymentType } from '../../../lib/types'
import { Select } from '../../../components/ui/Select'
import { Input } from '../../../components/ui/Input'
import { CurrencyInput } from '../../../components/ui/CurrencyInput'
import { DatePicker } from '../../../components/ui/DatePicker'
import { FileUpload } from '../../../components/ui/FileUpload'
import { Button } from '../../../components/ui/Button'

export function PaymentForm({ onSuccess }: { onSuccess?: () => void }) {
  const { role, employee } = useAuthStore()
  const { data: leadsResult } = useLeads({
    per_page: 200,
    employeeId: role === 'admin' ? undefined : employee?.id,
  })
  const submitMutation = useSubmitAdvancePayment()

  const leads = leadsResult?.data || []
  const [leadId, setLeadId] = useState('')
  const [serviceDesc, setServiceDesc] = useState('')
  const [totalAmount, setTotalAmount] = useState<number>(0)
  const [advanceAmount, setAdvanceAmount] = useState<number>(0)
  const [paymentType, setPaymentType] = useState<PaymentType>('advance')
  const [paymentDate, setPaymentDate] = useState(new Date().toISOString().split('T')[0])
  const [paymentMethod, setPaymentMethod] = useState('upi')
  const [transactionRef, setTransactionRef] = useState('')
  const [proofFile, setProofFile] = useState<File | null>(null)
  const [notes, setNotes] = useState('')

  const selectedLead = leads.find((l) => l.id === leadId)

  const handleLeadChange = (id: string) => {
    setLeadId(id)
    const found = leads.find((l) => l.id === id)
    if (found?.price_quoted && totalAmount === 0) {
      setTotalAmount(Number(found.price_quoted))
    }
    if (found?.services && found.services.length > 0 && !serviceDesc) {
      setServiceDesc(
        found.services
          .map((s) => s.custom_service_name || s.service?.name)
          .filter(Boolean)
          .join(', ')
      )
    }
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!selectedLead) return
    await submitMutation.mutateAsync({
      lead_id: selectedLead.id,
      organization_name: selectedLead.organization_name,
      service_description: serviceDesc,
      total_project_amount: totalAmount,
      advance_amount: advanceAmount,
      payment_type: paymentType,
      payment_date: paymentDate,
      payment_method: paymentMethod,
      transaction_reference: transactionRef,
      proof_file: proofFile,
      notes,
    })
    setLeadId('')
    setTotalAmount(0)
    setAdvanceAmount(0)
    setTransactionRef('')
    setProofFile(null)
    setNotes('')
    onSuccess?.()
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Select
          label="Client / Lead *"
          value={leadId}
          placeholder="Select lead..."
          onChange={(e) => handleLeadChange(e.target.value)}
          options={leads.map((l) => ({ value: l.id, label: l.organization_name }))}
          required
        />
        <Input
          label="Project / Service *"
          placeholder="e.g. Web Development + Meta Ads"
          value={serviceDesc}
          onChange={(e) => setServiceDesc(e.target.value)}
          required
        />
        <CurrencyInput
          label="Total Project Amount (INR) *"
          value={totalAmount || ''}
          onChange={setTotalAmount}
          required
        />
        <CurrencyInput
          label="Advance / Payment Amount (INR) *"
          value={advanceAmount || ''}
          onChange={setAdvanceAmount}
          error={
            advanceAmount > totalAmount && totalAmount > 0
              ? 'Advance cannot exceed total project amount'
              : undefined
          }
          required
        />
        <Select
          label="Payment Type"
          value={paymentType}
          onChange={(e) => setPaymentType(e.target.value as PaymentType)}
          options={[
            { value: 'advance', label: 'Advance Payment' },
            { value: 'milestone', label: 'Milestone Payment' },
            { value: 'final', label: 'Final Balance' },
            { value: 'additional', label: 'Additional Payment' },
          ]}
        />
        <DatePicker
          label="Payment Date *"
          value={paymentDate}
          onChange={(e) => setPaymentDate(e.target.value)}
          required
        />
        <Select
          label="Payment Method"
          value={paymentMethod}
          onChange={(e) => setPaymentMethod(e.target.value)}
          options={PAYMENT_METHODS}
        />
        <Input
          label="Transaction Reference / UTR"
          placeholder="e.g. UPI/412398123"
          value={transactionRef}
          onChange={(e) => setTransactionRef(e.target.value)}
        />
      </div>

      <FileUpload
        label="Payment Proof (Screenshot / Receipt)"
        accept={{ 'image/*': ['.png', '.jpg', '.jpeg', '.webp'], 'application/pdf': ['.pdf'] }}
        helpText="PNG, JPG, WEBP or PDF up to 10 MB"
        selectedFile={proofFile}
        onFileSelect={setProofFile}
      />

      <div className="space-y-1.5">
        <label className="block text-xs font-medium text-content-primary dark:text-content-dark-primary">
          Additional Notes
        </label>
        <textarea
          rows={2}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Payment terms, balance schedule, or remarks..."
          className="w-full rounded-md border border-surface-border bg-white p-2.5 text-sm dark:border-surface-dark-border dark:bg-surface-dark-secondary"
        />
      </div>

      <div className="flex justify-end">
        <Button
          type="submit"
          loading={submitMutation.isPending}
          disabled={!leadId || advanceAmount <= 0 || advanceAmount > totalAmount}
        >
          Submit for Verification
        </Button>
      </div>
    </form>
  )
}
