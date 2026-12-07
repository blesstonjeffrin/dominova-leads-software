import { ArrowLeft, CheckCircle2 } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { PageHeader } from '../../../components/layout/PageHeader'
import { Button } from '../../../components/ui/Button'
import { Skeleton } from '../../../components/ui/Skeleton'
import { EmptyState } from '../../../components/ui/EmptyState'
import { usePayments, useVerifyPayment } from '../hooks/usePayments'
import { PaymentVerifyCard } from '../components/PaymentVerifyCard'

export function PaymentVerificationPage() {
  const navigate = useNavigate()
  const { data: payments = [], isLoading } = usePayments('pending')
  const verifyMutation = useVerifyPayment()

  return (
    <div className="space-y-4">
      <PageHeader
        title="Payment Verification Queue"
        description="Review and verify employee-submitted advance payments before counting them as collected revenue."
        breadcrumb={
          <Button
            variant="ghost"
            size="sm"
            icon={<ArrowLeft className="h-4 w-4" />}
            onClick={() => navigate('/admin/payments')}
          >
            Back to Payments
          </Button>
        }
      />

      {isLoading ? (
        <Skeleton variant="table-row" count={3} />
      ) : payments.length === 0 ? (
        <EmptyState
          icon={<CheckCircle2 className="h-5 w-5" />}
          title="All caught up"
          description="There are no pending payments awaiting verification."
        />
      ) : (
        <div className="space-y-3">
          {payments.map((p) => (
            <PaymentVerifyCard
              key={p.id}
              payment={p}
              loading={verifyMutation.isPending}
              onVerify={async (id) => {
                await verifyMutation.mutateAsync({ paymentId: id, action: 'verified' })
              }}
              onReject={async (id, reason) => {
                await verifyMutation.mutateAsync({ paymentId: id, action: 'rejected', reason })
              }}
            />
          ))}
        </div>
      )}
    </div>
  )
}
