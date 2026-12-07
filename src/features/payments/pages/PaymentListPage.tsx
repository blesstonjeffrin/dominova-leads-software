import { useState } from 'react'
import { CreditCard, ShieldCheck } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { PageHeader } from '../../../components/layout/PageHeader'
import { Button } from '../../../components/ui/Button'
import { Tabs } from '../../../components/ui/Tabs'
import { Skeleton } from '../../../components/ui/Skeleton'
import { EmptyState } from '../../../components/ui/EmptyState'
import { usePayments } from '../hooks/usePayments'
import { PaymentTable } from '../components/PaymentTable'

export function PaymentListPage() {
  const navigate = useNavigate()
  const [tab, setTab] = useState('all')
  const { data: payments = [], isLoading } = usePayments(tab)

  const pendingCount = payments.filter(
    (p) => p.verification_status === 'submitted' || p.verification_status === 'pending_verification'
  ).length

  return (
    <div className="space-y-4">
      <PageHeader
        title="Payments"
        description="Track advance payments, milestones, and verification status. Only verified payments count toward company revenue."
        actions={
          <Button
            size="sm"
            icon={<ShieldCheck className="h-4 w-4" />}
            onClick={() => navigate('/admin/payments/verify')}
          >
            Verification Queue ({pendingCount})
          </Button>
        }
      />

      <Tabs
        activeTab={tab}
        onChange={setTab}
        tabs={[
          { value: 'all', label: 'All Payments' },
          { value: 'pending', label: 'Pending Verification' },
          { value: 'verified', label: 'Verified' },
          { value: 'rejected', label: 'Rejected' },
        ]}
      />

      {isLoading ? (
        <Skeleton variant="table-row" count={5} />
      ) : payments.length === 0 ? (
        <EmptyState
          icon={<CreditCard className="h-5 w-5" />}
          title="No payments recorded"
          description="Advance payments submitted by employees will appear here."
        />
      ) : (
        <PaymentTable payments={payments} />
      )}
    </div>
  )
}
