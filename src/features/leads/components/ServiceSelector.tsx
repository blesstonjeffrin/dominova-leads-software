import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { useQueryClient } from '@tanstack/react-query'
import type { LeadService } from '../../../lib/types'
import { useServiceCatalog } from '../hooks/useLeads'
import { leadService } from '../services/leadService'
import { MultiSelect } from '../../../components/ui/MultiSelect'
import { Input } from '../../../components/ui/Input'
import { Button } from '../../../components/ui/Button'

interface ServiceSelectorProps {
  leadId: string
  currentServices?: LeadService[]
}

export function ServiceSelector({ leadId, currentServices = [] }: ServiceSelectorProps) {
  const qc = useQueryClient()
  const { data: catalog = [] } = useServiceCatalog()
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [customName, setCustomName] = useState('')
  const [saving, setSaving] = useState(false)

  const otherService = catalog.find((s) => s.slug === 'other')

  useEffect(() => {
    setSelectedIds(currentServices.map((s) => s.service_id))
    const otherEntry = currentServices.find((s) => s.service?.slug === 'other')
    setCustomName(otherEntry?.custom_service_name || '')
  }, [currentServices])

  const isOtherSelected = otherService ? selectedIds.includes(otherService.id) : false

  const handleSave = async () => {
    setSaving(true)
    try {
      await leadService.syncLeadServices(
        leadId,
        selectedIds,
        customName.trim(),
        otherService?.id
      )
      toast.success('Services updated')
      qc.invalidateQueries({ queryKey: ['lead', leadId] })
      qc.invalidateQueries({ queryKey: ['leads'] })
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save services')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-3">
      <MultiSelect
        label="Services Interested In"
        placeholder="Select services..."
        options={catalog.map((c) => ({ value: c.id, label: c.name }))}
        selected={selectedIds}
        onChange={setSelectedIds}
      />

      {isOtherSelected && (
        <Input
          label="Specify Other Service"
          placeholder="e.g. SEO Audit, WhatsApp Automation..."
          value={customName}
          onChange={(e) => setCustomName(e.target.value)}
        />
      )}

      <Button size="sm" variant="outline" loading={saving} onClick={handleSave}>
        Update Services
      </Button>
    </div>
  )
}
