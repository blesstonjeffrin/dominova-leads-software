import type { PaymentWithDetails } from '../../../lib/types'
import { PAYMENT_STATUSES } from '../../../lib/constants'
import { formatCurrency, formatDate } from '../../../lib/utils'
import { Badge } from '../../../components/ui/Badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../../../components/ui/Table'

export function PaymentTable({ payments }: { payments: PaymentWithDetails[] }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Organization</TableHead>
          <TableHead>Submitted By</TableHead>
          <TableHead>Type</TableHead>
          <TableHead>Amount (INR)</TableHead>
          <TableHead>Method / Ref</TableHead>
          <TableHead>Date</TableHead>
          <TableHead>Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {payments.map((p) => {
          const st = PAYMENT_STATUSES.find((s) => s.value === p.verification_status)
          return (
            <TableRow key={p.id}>
              <TableCell>
                <p className="font-medium text-xs sm:text-sm">
                  {p.deal?.organization_name || 'Client'}
                </p>
                <p className="text-2xs text-content-secondary">
                  {p.deal?.service_description || '—'}
                </p>
              </TableCell>
              <TableCell className="text-xs">
                {p.employee?.profile?.full_name || '—'}
              </TableCell>
              <TableCell className="text-xs capitalize">{p.payment_type}</TableCell>
              <TableCell className="text-xs font-semibold tabular-nums">
                {formatCurrency(p.amount)}
              </TableCell>
              <TableCell className="text-xs">
                <span className="uppercase">{p.payment_method || '—'}</span>
                {p.transaction_reference && (
                  <p className="font-mono text-2xs text-content-secondary">
                    {p.transaction_reference}
                  </p>
                )}
              </TableCell>
              <TableCell className="text-xs text-content-secondary">
                {formatDate(p.payment_date)}
              </TableCell>
              <TableCell>
                <Badge variant={st?.badge || 'default'} dot>
                  {st?.label || p.verification_status}
                </Badge>
              </TableCell>
            </TableRow>
          )
        })}
      </TableBody>
    </Table>
  )
}
