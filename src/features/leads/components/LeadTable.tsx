import { ExternalLink, Eye, UserCheck } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import type { LeadWithDetails } from '../../../lib/types'
import { PIPELINE_STAGES, RESPONSE_STATUSES } from '../../../lib/constants'
import { formatCurrency, isValidUrl } from '../../../lib/utils'
import { Badge } from '../../../components/ui/Badge'
import { Button } from '../../../components/ui/Button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../../../components/ui/Table'

interface LeadTableProps {
  leads: LeadWithDetails[]
  isAdmin?: boolean
  onReassign?: (lead: LeadWithDetails) => void
}

export function LeadTable({ leads, isAdmin = false, onReassign }: LeadTableProps) {
  const navigate = useNavigate()

  const getDetailPath = (id: string) => (isAdmin ? `/admin/leads/${id}` : `/leads/${id}`)

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Organization</TableHead>
          <TableHead>Contact</TableHead>
          <TableHead>GBP</TableHead>
          <TableHead>Response</TableHead>
          <TableHead>Interest</TableHead>
          <TableHead>Sample</TableHead>
          <TableHead>Quoted</TableHead>
          <TableHead>Pipeline Stage</TableHead>
          {isAdmin && <TableHead>Assignee</TableHead>}
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {leads.map((lead) => {
          const resp = RESPONSE_STATUSES.find((r) => r.value === lead.response_status)
          const stage = PIPELINE_STAGES.find((s) => s.value === lead.pipeline_stage)
          const validGbp = isValidUrl(lead.google_business_url)

          return (
            <TableRow key={lead.id} onClick={() => navigate(getDetailPath(lead.id))}>
              <TableCell>
                <p className="font-medium text-content-primary dark:text-content-dark-primary">
                  {lead.organization_name}
                </p>
                {lead.services && lead.services.length > 0 && (
                  <p className="mt-0.5 text-2xs text-content-secondary dark:text-content-dark-secondary">
                    {lead.services
                      .map((s) => s.custom_service_name || s.service?.name)
                      .filter(Boolean)
                      .join(', ')}
                  </p>
                )}
              </TableCell>
              <TableCell className="font-mono text-xs whitespace-nowrap">
                {lead.contact_number || (
                  <span className="font-sans text-content-tertiary">Number Not Available</span>
                )}
              </TableCell>
              <TableCell>
                <div onClick={(e) => e.stopPropagation()}>
                  {validGbp ? (
                    <a
                      href={lead.google_business_url!}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-md border border-surface-border px-2 py-1 text-xs font-medium text-accent-600 hover:bg-accent-50 dark:border-surface-dark-border dark:text-accent-400 dark:hover:bg-accent-950/40"
                    >
                      <span>Profile</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  ) : (
                    <span className="text-xs text-content-tertiary">—</span>
                  )}
                </div>
              </TableCell>
              <TableCell>
                {resp ? (
                  <Badge variant={resp.badge}>{resp.label}</Badge>
                ) : !lead.contact_number ? (
                  <Badge variant="default">Number Not Available</Badge>
                ) : (
                  <span className="text-xs text-content-tertiary">Not called</span>
                )}
              </TableCell>
              <TableCell>
                {lead.is_interested === true ? (
                  <Badge variant="success">
                    Yes {lead.interest_percentage ? `(${lead.interest_percentage}%)` : ''}
                  </Badge>
                ) : lead.is_interested === false ? (
                  <Badge variant="danger">No</Badge>
                ) : (
                  <span className="text-xs text-content-tertiary">—</span>
                )}
              </TableCell>
              <TableCell>
                <Badge variant={lead.sample_status === 'sent' ? 'info' : 'outline'}>
                  {lead.sample_status === 'sent' ? 'Sent' : 'Not Sent'}
                </Badge>
              </TableCell>
              <TableCell className="tabular-nums text-xs font-medium">
                {lead.price_quoted ? formatCurrency(lead.price_quoted) : '—'}
              </TableCell>
              <TableCell>
                <span
                  className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
                    stage?.color || 'bg-zinc-100 text-zinc-700'
                  }`}
                >
                  {stage?.label || lead.pipeline_stage}
                </span>
              </TableCell>
              {isAdmin && (
                <TableCell className="text-xs">
                  {lead.assignee?.profile?.full_name || (
                    <span className="text-content-tertiary">Unallocated</span>
                  )}
                </TableCell>
              )}
              <TableCell className="text-right">
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex items-center gap-1"
                >
                  <Button
                    size="sm"
                    variant="ghost"
                    icon={<Eye className="h-3.5 w-3.5" />}
                    onClick={() => navigate(getDetailPath(lead.id))}
                  >
                    Open
                  </Button>
                  {isAdmin && onReassign && (
                    <Button
                      size="sm"
                      variant="ghost"
                      icon={<UserCheck className="h-3.5 w-3.5" />}
                      onClick={() => onReassign(lead)}
                    >
                      Reassign
                    </Button>
                  )}
                </div>
              </TableCell>
            </TableRow>
          )
        })}
      </TableBody>
    </Table>
  )
}
