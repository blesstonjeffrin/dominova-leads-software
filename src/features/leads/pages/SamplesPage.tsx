import { Send } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../../stores/authStore'
import { useLeads } from '../hooks/useLeads'
import { formatCurrency, formatDate } from '../../../lib/utils'
import { PageHeader } from '../../../components/layout/PageHeader'
import { Skeleton } from '../../../components/ui/Skeleton'
import { EmptyState } from '../../../components/ui/EmptyState'
import { Badge } from '../../../components/ui/Badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../../../components/ui/Table'

export function SamplesPage() {
  const navigate = useNavigate()
  const employee = useAuthStore((s) => s.employee)
  const { data: result, isLoading } = useLeads({
    per_page: 100,
    employeeId: employee?.id,
  })

  const sampleLeads = (result?.data || []).filter(
    (l) => l.sample_status === 'sent' || (l.price_quoted && l.price_quoted > 0)
  )

  return (
    <div className="space-y-4">
      <PageHeader
        title="Samples & Proposals"
        description="Track leads where samples have been sent or pricing proposals have been quoted."
      />

      {isLoading ? (
        <Skeleton variant="table-row" count={5} />
      ) : sampleLeads.length === 0 ? (
        <EmptyState
          icon={<Send className="h-5 w-5" />}
          title="No samples or proposals yet"
          description="Open any assigned lead to mark a sample as sent or record a quoted price."
        />
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Organization</TableHead>
              <TableHead>Sample Status</TableHead>
              <TableHead>Sample Date</TableHead>
              <TableHead>Quoted Price (INR)</TableHead>
              <TableHead>Quote Date</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sampleLeads.map((l) => (
              <TableRow key={l.id} onClick={() => navigate(`/leads/${l.id}`)}>
                <TableCell className="font-medium text-xs sm:text-sm">
                  {l.organization_name}
                </TableCell>
                <TableCell>
                  <Badge variant={l.sample_status === 'sent' ? 'info' : 'outline'}>
                    {l.sample_status === 'sent' ? 'Sample Sent' : 'Not Sent'}
                  </Badge>
                </TableCell>
                <TableCell className="text-xs text-content-secondary">
                  {formatDate(l.sample_sent_date)}
                </TableCell>
                <TableCell className="text-xs font-medium tabular-nums">
                  {l.price_quoted ? formatCurrency(l.price_quoted) : '—'}
                </TableCell>
                <TableCell className="text-xs text-content-secondary">
                  {formatDate(l.price_quoted_date)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  )
}
