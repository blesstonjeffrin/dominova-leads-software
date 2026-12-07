import { useState } from 'react'
import { Handshake } from 'lucide-react'
import { PageHeader } from '../../../components/layout/PageHeader'
import { SearchInput } from '../../../components/ui/SearchInput'
import { Badge } from '../../../components/ui/Badge'
import { Skeleton } from '../../../components/ui/Skeleton'
import { EmptyState } from '../../../components/ui/EmptyState'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../../../components/ui/Table'
import { formatCurrency, formatDate } from '../../../lib/utils'
import { useDeals } from '../hooks/useDeals'

export function DealsPage() {
  const [search, setSearch] = useState('')
  const { data: deals = [], isLoading } = useDeals()

  const filtered = deals.filter((d) =>
    !search.trim()
      ? true
      : d.organization_name.toLowerCase().includes(search.toLowerCase()) ||
        (d.employee?.profile?.full_name || '').toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-4">
      <PageHeader
        title="Closed Deals"
        description="Track closed client deals, responsible employees, verified advances, and remaining balances."
      />

      <SearchInput
        value={search}
        onChange={setSearch}
        placeholder="Search organization or employee..."
        className="sm:w-72"
      />

      {isLoading ? (
        <Skeleton variant="table-row" count={5} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Handshake className="h-5 w-5" />}
          title="No closed deals yet"
          description="Deals are created automatically when employees submit advance payments."
        />
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Organization</TableHead>
              <TableHead>Project / Service</TableHead>
              <TableHead>Closed By</TableHead>
              <TableHead>Project Amount</TableHead>
              <TableHead>Verified Paid</TableHead>
              <TableHead>Pending</TableHead>
              <TableHead>Remaining</TableHead>
              <TableHead>Closed Date</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((d) => (
              <TableRow key={d.id}>
                <TableCell className="font-medium text-xs sm:text-sm">
                  {d.organization_name}
                </TableCell>
                <TableCell className="text-xs text-content-secondary">
                  {d.service_description || '—'}
                </TableCell>
                <TableCell className="text-xs">
                  {d.employee?.profile?.full_name || '—'}
                </TableCell>
                <TableCell className="text-xs font-semibold tabular-nums">
                  {formatCurrency(d.total_project_amount)}
                </TableCell>
                <TableCell className="text-xs font-medium tabular-nums text-emerald-600">
                  {formatCurrency(d.verified_paid || 0)}
                </TableCell>
                <TableCell className="text-xs tabular-nums text-amber-600">
                  {d.pending_paid ? formatCurrency(d.pending_paid) : '—'}
                </TableCell>
                <TableCell className="text-xs tabular-nums">
                  <Badge variant={(d.remaining_balance || 0) === 0 ? 'success' : 'outline'}>
                    {formatCurrency(d.remaining_balance || 0)}
                  </Badge>
                </TableCell>
                <TableCell className="text-xs text-content-secondary">
                  {formatDate(d.closed_at)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  )
}
