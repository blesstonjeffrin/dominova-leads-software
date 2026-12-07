import { useState } from 'react'
import { CheckSquare, UserPlus } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useEmployees } from '../../employees/hooks/useEmployees'
import { useImportBatches } from '../hooks/useLeadImport'
import {
  useAllocateLeads,
  useAllocationHistory,
  useAllocationStats,
  useUnallocatedLeads,
} from '../hooks/useLeadAllocation'
import { formatDateTime } from '../../../lib/utils'
import { MetricCard } from '../../../components/charts/MetricCard'
import { Card } from '../../../components/ui/Card'
import { Select } from '../../../components/ui/Select'
import { Input } from '../../../components/ui/Input'
import { Button } from '../../../components/ui/Button'
import { Badge } from '../../../components/ui/Badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../../../components/ui/Table'

export function AllocationInterface() {
  const [searchParams, setSearchParams] = useSearchParams()
  const initialBatch = searchParams.get('batch') || ''

  const [selectedBatchId, setSelectedBatchId] = useState(initialBatch)
  const [selectedEmployeeId, setSelectedEmployeeId] = useState('')
  const [mode, setMode] = useState<'bulk' | 'manual'>('bulk')
  const [quantity, setQuantity] = useState<number>(50)
  const [selectedLeadIds, setSelectedLeadIds] = useState<string[]>([])

  const { data: batches = [] } = useImportBatches()
  const { data: stats } = useAllocationStats(selectedBatchId || undefined)
  const { data: employees = [] } = useEmployees('active')
  const { data: unallocated = [] } = useUnallocatedLeads(selectedBatchId || undefined)
  const { data: history = [] } = useAllocationHistory()
  const allocateMutation = useAllocateLeads()

  const maxLimit = stats?.allocationLimit || 200
  const availableCount = stats?.unallocated || 0

  const handleBatchChange = (batchId: string) => {
    setSelectedBatchId(batchId)
    setSelectedLeadIds([])
    if (batchId) {
      setSearchParams({ batch: batchId })
    } else {
      setSearchParams({})
    }
  }

  const toggleLead = (id: string) => {
    setSelectedLeadIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    )
  }

  const handleAllocate = async () => {
    if (!selectedEmployeeId) {
      toast.error('Please select an employee')
      return
    }

    let idsToAllocate: string[] = []
    if (mode === 'bulk') {
      if (quantity <= 0) {
        toast.error('Enter a valid quantity')
        return
      }
      if (quantity > availableCount) {
        toast.error(`Only ${availableCount} unallocated leads available in this selection`)
        return
      }
      if (quantity > maxLimit) {
        toast.error(`Maximum batch allocation limit is ${maxLimit} leads (configurable in Settings)`)
        return
      }
      idsToAllocate = unallocated.slice(0, quantity).map((l) => l.id)
    } else {
      if (selectedLeadIds.length === 0) {
        toast.error('Select at least one lead')
        return
      }
      idsToAllocate = selectedLeadIds
    }

    await allocateMutation.mutateAsync({
      leadIds: idsToAllocate,
      employeeId: selectedEmployeeId,
    })
    setSelectedLeadIds([])
  }

  const selectedBatch = batches.find((b) => b.id === selectedBatchId)

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <MetricCard
          label={selectedBatch ? `Project: ${selectedBatch.project_name || selectedBatch.file_name}` : 'Total Imported Leads'}
          value={stats?.total ?? 0}
        />
        <MetricCard
          label="Unallocated Leads"
          value={stats?.unallocated ?? 0}
          subtitle="Available for distribution"
        />
        <MetricCard label="Allocated Leads" value={stats?.allocated ?? 0} />
      </div>

      <Card header={<h3 className="text-sm font-semibold">Distribute Leads by Lead Project</h3>}>
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Select
              label="Lead Project (Excel Sheet)"
              value={selectedBatchId}
              placeholder="All Lead Projects"
              onChange={(e) => handleBatchChange(e.target.value)}
              options={batches.map((b) => ({
                value: b.id,
                label: `${b.project_name || b.file_name} (${b.unallocated_count ?? 0} left)`,
              }))}
            />

            <Select
              label="Select Employee *"
              value={selectedEmployeeId}
              placeholder="Choose an active employee..."
              onChange={(e) => setSelectedEmployeeId(e.target.value)}
              options={employees.map((e) => ({
                value: e.id,
                label: `${e.profile?.full_name} (${e.employee_code}) — ${e.assigned_count ?? 0} leads`,
              }))}
            />

            <Select
              label="Allocation Mode"
              value={mode}
              onChange={(e) => setMode(e.target.value as 'bulk' | 'manual')}
              options={[
                { value: 'bulk', label: 'Bulk Quantity (Auto-select)' },
                { value: 'manual', label: 'Manual Lead Selection' },
              ]}
            />

            {mode === 'bulk' && (
              <Input
                label={`Quantity (0–${Math.min(maxLimit, availableCount)} available)`}
                type="number"
                min={1}
                max={Math.min(maxLimit, availableCount)}
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
              />
            )}
          </div>

          {mode === 'manual' && (
            <div className="max-h-72 overflow-y-auto rounded-md border border-surface-border dark:border-surface-dark-border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Select</TableHead>
                    <TableHead>Organization</TableHead>
                    <TableHead>Contact</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {unallocated.length === 0 ? (
                    <TableRow>
                      <TableCell className="text-xs text-content-secondary">
                        No unallocated leads in this project.
                      </TableCell>
                    </TableRow>
                  ) : (
                    unallocated.slice(0, 100).map((lead) => (
                      <TableRow key={lead.id} onClick={() => toggleLead(lead.id)}>
                        <TableCell>
                          <input
                            type="checkbox"
                            checked={selectedLeadIds.includes(lead.id)}
                            onChange={() => {}}
                            className="rounded border-surface-border text-accent-600"
                          />
                        </TableCell>
                        <TableCell className="text-xs font-medium">
                          {lead.organization_name}
                        </TableCell>
                        <TableCell className="text-xs font-mono">
                          {lead.contact_number || '—'}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          )}

          <div className="flex items-center justify-between pt-2">
            <span className="text-xs text-content-secondary">
              {mode === 'manual'
                ? `${selectedLeadIds.length} lead(s) selected`
                : `Will allocate ${Math.min(quantity || 0, availableCount)} unallocated lead(s)${
                    selectedBatch ? ` from "${selectedBatch.project_name || selectedBatch.file_name}"` : ''
                  }`}
            </span>
            <Button
              onClick={handleAllocate}
              loading={allocateMutation.isPending}
              disabled={availableCount === 0}
              icon={mode === 'bulk' ? <UserPlus className="h-4 w-4" /> : <CheckSquare className="h-4 w-4" />}
            >
              Confirm Allocation
            </Button>
          </div>
        </div>
      </Card>

      <Card header={<h3 className="text-sm font-semibold">Recent Allocation History</h3>} padding="none">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Lead</TableHead>
              <TableHead>Assigned To</TableHead>
              <TableHead>Previous</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Date</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {history.length === 0 ? (
              <TableRow>
                <TableCell className="text-xs text-content-secondary">
                  No allocations yet.
                </TableCell>
              </TableRow>
            ) : (
              history.slice(0, 20).map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="text-xs font-medium">
                    {item.lead?.organization_name || 'Lead'}
                  </TableCell>
                  <TableCell className="text-xs">
                    {item.employee?.profile?.full_name || '—'}
                  </TableCell>
                  <TableCell className="text-xs text-content-secondary">
                    {item.previous_employee?.profile?.full_name || '—'}
                  </TableCell>
                  <TableCell>
                    <Badge variant={item.status === 'active' ? 'success' : 'outline'}>
                      {item.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-xs text-content-secondary">
                    {formatDateTime(item.assigned_at)}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  )
}
