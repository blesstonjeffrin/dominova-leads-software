import { Check, XCircle } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import type { FollowUp } from '../../../lib/types'
import { FOLLOW_UP_STATUSES } from '../../../lib/constants'
import { formatDate } from '../../../lib/utils'
import { useAuthStore } from '../../../stores/authStore'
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

interface FollowUpListProps {
  followUps: FollowUp[]
  onComplete: (id: string) => void
  onCancel: (id: string) => void
}

export function FollowUpList({ followUps, onComplete, onCancel }: FollowUpListProps) {
  const navigate = useNavigate()
  const role = useAuthStore((s) => s.role)
  const isAdmin = role === 'admin'

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Lead / Organization</TableHead>
          <TableHead>Scheduled</TableHead>
          <TableHead>Reason</TableHead>
          {isAdmin && <TableHead>Employee</TableHead>}
          <TableHead>Status</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {followUps.map((f) => {
          const st = FOLLOW_UP_STATUSES.find((s) => s.value === f.status)
          return (
            <TableRow
              key={f.id}
              onClick={() =>
                f.lead?.id && navigate(isAdmin ? `/admin/leads/${f.lead.id}` : `/leads/${f.lead.id}`)
              }
            >
              <TableCell>
                <p className="font-medium text-xs sm:text-sm">
                  {f.lead?.organization_name || 'Lead'}
                </p>
                <p className="text-2xs text-content-secondary">{f.lead?.contact_number || '—'}</p>
              </TableCell>
              <TableCell className="text-xs whitespace-nowrap">
                {formatDate(f.scheduled_date)}
                {f.scheduled_time ? ` · ${f.scheduled_time.slice(0, 5)}` : ''}
              </TableCell>
              <TableCell className="text-xs max-w-xs truncate">{f.reason || '—'}</TableCell>
              {isAdmin && (
                <TableCell className="text-xs">
                  {f.employee?.profile?.full_name || '—'}
                </TableCell>
              )}
              <TableCell>
                <Badge variant={st?.badge || 'default'}>{st?.label || f.status}</Badge>
              </TableCell>
              <TableCell className="text-right">
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex items-center gap-1"
                >
                  {(f.status === 'pending' || f.status === 'rescheduled' || f.status === 'overdue') && (
                    <>
                      <Button
                        size="sm"
                        variant="ghost"
                        icon={<Check className="h-3.5 w-3.5 text-emerald-600" />}
                        onClick={() => onComplete(f.id)}
                      >
                        Done
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        icon={<XCircle className="h-3.5 w-3.5 text-content-tertiary" />}
                        onClick={() => onCancel(f.id)}
                      >
                        Cancel
                      </Button>
                    </>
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
