import { useNavigate } from 'react-router-dom'
import type { LeadWithDetails, PipelineStage } from '../../../lib/types'
import { PIPELINE_STAGES } from '../../../lib/constants'
import { formatCurrency, formatDate } from '../../../lib/utils'
import { useAuthStore } from '../../../stores/authStore'
import { Select } from '../../../components/ui/Select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../../../components/ui/Table'

interface PipelineTableProps {
  leads: LeadWithDetails[]
  onMoveStage: (leadId: string, fromStage: PipelineStage, toStage: PipelineStage) => void
}

export function PipelineTable({ leads, onMoveStage }: PipelineTableProps) {
  const navigate = useNavigate()
  const role = useAuthStore((s) => s.role)

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Organization</TableHead>
          <TableHead>Assignee</TableHead>
          <TableHead>Quoted Amount</TableHead>
          <TableHead>Interest</TableHead>
          <TableHead>Stage</TableHead>
          <TableHead>Updated</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {leads.map((lead) => (
          <TableRow
            key={lead.id}
            onClick={() =>
              navigate(role === 'admin' ? `/admin/leads/${lead.id}` : `/leads/${lead.id}`)
            }
          >
            <TableCell className="font-medium text-xs sm:text-sm">
              {lead.organization_name}
            </TableCell>
            <TableCell className="text-xs">
              {lead.assignee?.profile?.full_name || 'Unallocated'}
            </TableCell>
            <TableCell className="text-xs tabular-nums font-medium">
              {lead.price_quoted ? formatCurrency(lead.price_quoted) : '—'}
            </TableCell>
            <TableCell className="text-xs">
              {lead.interest_percentage ? `${lead.interest_percentage}%` : '—'}
            </TableCell>
            <TableCell>
              <div onClick={(e) => e.stopPropagation()} className="w-44">
                <Select
                  size="sm"
                  value={lead.pipeline_stage}
                  onChange={(e) =>
                    onMoveStage(
                      lead.id,
                      lead.pipeline_stage,
                      e.target.value as PipelineStage
                    )
                  }
                  options={PIPELINE_STAGES.map((s) => ({ value: s.value, label: s.label }))}
                />
              </div>
            </TableCell>
            <TableCell className="text-xs text-content-secondary">
              {formatDate(lead.updated_at)}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
