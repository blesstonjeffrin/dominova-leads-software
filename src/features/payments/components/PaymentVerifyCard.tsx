import { useState } from 'react'
import { CheckCircle2, XCircle } from 'lucide-react'
import type { PaymentWithDetails } from '../../../lib/types'
import { formatCurrency, formatDate } from '../../../lib/utils'
import { Card } from '../../../components/ui/Card'
import { Badge } from '../../../components/ui/Badge'
import { Button } from '../../../components/ui/Button'
import { Input } from '../../../components/ui/Input'

interface PaymentVerifyCardProps {
  payment: PaymentWithDetails
  onVerify: (id: string) => Promise<void>
  onReject: (id: string, reason: string) => Promise<void>
  loading?: boolean
}

export function PaymentVerifyCard({
  payment,
  onVerify,
  onReject,
  loading,
}: PaymentVerifyCardProps) {
  const [rejecting, setRejecting] = useState(false)
  const [reason, setReason] = useState('')

  return (
    <Card>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold text-content-primary dark:text-content-dark-primary">
              {payment.deal?.organization_name || 'Client Deal'}
            </h3>
            <Badge variant="warning">Pending Verification</Badge>
          </div>
          <p className="text-xs text-content-secondary">
            Submitted by <strong>{payment.employee?.profile?.full_name}</strong> on{' '}
            {formatDate(payment.payment_date)}
          </p>
          <div className="flex flex-wrap gap-4 pt-1 text-xs">
            <span>
              Amount: <strong className="text-emerald-600">{formatCurrency(payment.amount)}</strong>
            </span>
            <span>
              Project Total:{' '}
              <strong>{formatCurrency(payment.deal?.total_project_amount || 0)}</strong>
            </span>
            <span>
              Method: <strong className="uppercase">{payment.payment_method || '—'}</strong>
            </span>
            {payment.transaction_reference && (
              <span>
                Ref: <code className="font-mono">{payment.transaction_reference}</code>
              </span>
            )}
          </div>
          {payment.notes && (
            <p className="text-xs text-content-secondary pt-1">Note: {payment.notes}</p>
          )}
        </div>

        <div className="flex flex-col gap-2 shrink-0">
          {!rejecting ? (
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                loading={loading}
                icon={<CheckCircle2 className="h-3.5 w-3.5" />}
                onClick={() => onVerify(payment.id)}
              >
                Verify Payment
              </Button>
              <Button
                size="sm"
                variant="outline"
                icon={<XCircle className="h-3.5 w-3.5 text-danger-600" />}
                onClick={() => setRejecting(true)}
              >
                Reject
              </Button>
            </div>
          ) : (
            <div className="flex flex-col gap-2 w-64">
              <Input
                size="sm"
                placeholder="Reason for rejection..."
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              />
              <div className="flex justify-end gap-1.5">
                <Button size="sm" variant="ghost" onClick={() => setRejecting(false)}>
                  Cancel
                </Button>
                <Button
                  size="sm"
                  variant="danger"
                  disabled={!reason.trim()}
                  loading={loading}
                  onClick={() => onReject(payment.id, reason)}
                >
                  Confirm Reject
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </Card>
  )
}
