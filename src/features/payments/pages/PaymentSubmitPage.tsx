import { PageHeader } from '../../../components/layout/PageHeader'
import { Card } from '../../../components/ui/Card'
import { usePayments } from '../hooks/usePayments'
import { PaymentForm } from '../components/PaymentForm'
import { PaymentTable } from '../components/PaymentTable'

export function PaymentSubmitPage() {
  const { data: payments = [] } = usePayments('all')

  return (
    <div className="space-y-6">
      <PageHeader
        title="Advance Payment Submissions"
        description="Record client advance payments. Submitted payments enter the Admin verification queue."
      />

      <Card header={<h3 className="text-sm font-semibold">Record New Payment</h3>}>
        <PaymentForm />
      </Card>

      <div className="space-y-3">
        <h3 className="text-sm font-semibold">My Submitted Payments</h3>
        <PaymentTable payments={payments} />
      </div>
    </div>
  )
}
