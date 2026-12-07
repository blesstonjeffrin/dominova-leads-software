import { useState } from 'react'
import {
  CheckCircle2,
  CreditCard,
  Database,
  Handshake,
  IndianRupee,
  PhoneCall,
  Send,
  TrendingUp,
  UserCheck,
  Users,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { PIPELINE_STAGES } from '../../../lib/constants'
import { formatCurrency, formatDate } from '../../../lib/utils'
import { PageHeader } from '../../../components/layout/PageHeader'
import { MetricCard } from '../../../components/charts/MetricCard'
import { AreaChart } from '../../../components/charts/AreaChart'
import { BarChart } from '../../../components/charts/BarChart'
import { Card } from '../../../components/ui/Card'
import { Select } from '../../../components/ui/Select'
import { Skeleton } from '../../../components/ui/Skeleton'
import { Badge } from '../../../components/ui/Badge'
import { Button } from '../../../components/ui/Button'
import { useDashboardStats } from '../hooks/useDashboardStats'
import { useDeals } from '../../deals/hooks/useDeals'
import { usePayments } from '../../payments/hooks/usePayments'
import { usePipeline } from '../../pipeline/hooks/usePipeline'
import { usePerformance } from '../../performance/hooks/usePerformance'

export function AdminDashboard() {
  const navigate = useNavigate()
  const [dateRange, setDateRange] = useState<'all' | 'today' | 'week' | 'month' | 'year'>('all')
  const { data: stats, isLoading } = useDashboardStats(dateRange)
  const { data: deals = [] } = useDeals()
  const { data: payments = [] } = usePayments('all')
  const { data: pipelineLeads = [] } = usePipeline()
  const { data: perf = [] } = usePerformance()

  // Revenue over time from verified payments only
  const revenueByDateMap = new Map<string, number>()
  for (const p of payments) {
    if (p.verification_status === 'verified') {
      const key = p.payment_date.slice(0, 7) // YYYY-MM
      revenueByDateMap.set(key, (revenueByDateMap.get(key) || 0) + Number(p.amount))
    }
  }
  const revenueChartData = Array.from(revenueByDateMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, revenue]) => ({ month, revenue }))

  // Pipeline distribution
  const pipelineChartData = PIPELINE_STAGES.map((stage) => ({
    stage: stage.label.split(' ')[0],
    count: pipelineLeads.filter((l) => l.pipeline_stage === stage.value).length,
  }))

  return (
    <div className="space-y-6">
      <PageHeader
        title="Admin Control Center"
        description="Real-time overview of leads, employee activity, deals, and verified revenue."
        actions={
          <div className="flex items-center gap-2">
            <div className="w-36">
              <Select
                size="sm"
                value={dateRange}
                onChange={(e) =>
                  setDateRange(e.target.value as 'all' | 'today' | 'week' | 'month' | 'year')
                }
                options={[
                  { value: 'all', label: 'All Time' },
                  { value: 'today', label: 'Today' },
                  { value: 'week', label: 'Last 7 Days' },
                  { value: 'month', label: 'This Month' },
                  { value: 'year', label: 'This Year' },
                ]}
              />
            </div>
            <Button size="sm" onClick={() => navigate('/admin/imports')}>
              Import Leads
            </Button>
          </div>
        }
      />

      {isLoading || !stats ? (
        <Skeleton variant="card" count={8} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <MetricCard
            label="Total Leads"
            value={stats.totalLeads}
            subtitle={`${stats.allocatedLeads} allocated · ${stats.unallocatedLeads} unallocated`}
            icon={<Database className="h-4 w-4" />}
          />
          <MetricCard
            label="Employees"
            value={stats.activeEmployees}
            subtitle={`${stats.totalEmployees} total accounts`}
            icon={<Users className="h-4 w-4" />}
          />
          <MetricCard
            label="Leads Contacted"
            value={stats.contactedLeads}
            subtitle={`${stats.interestedLeads} interested`}
            icon={<PhoneCall className="h-4 w-4" />}
          />
          <MetricCard
            label="Samples Sent"
            value={stats.samplesSent}
            subtitle={`${stats.advancePaymentsCount} advance submissions`}
            icon={<Send className="h-4 w-4" />}
          />
          <MetricCard
            label="Closed Deals"
            value={stats.closedSalesCount}
            subtitle={`Project value ${formatCurrency(stats.totalProjectValue)}`}
            icon={<Handshake className="h-4 w-4" />}
          />
          <MetricCard
            label="Verified Revenue"
            value={formatCurrency(stats.totalVerifiedRevenue)}
            subtitle="Confirmed collections only"
            icon={<IndianRupee className="h-4 w-4" />}
          />
          <MetricCard
            label="Pending Verification"
            value={formatCurrency(stats.pendingVerificationAmount)}
            subtitle="Awaiting Admin approval"
            icon={<CreditCard className="h-4 w-4" />}
          />
          <MetricCard
            label="Outstanding Balance"
            value={formatCurrency(stats.outstandingPayments)}
            subtitle="Agreed value minus verified paid"
            icon={<TrendingUp className="h-4 w-4" />}
          />
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card header={<h3 className="text-sm font-semibold">Verified Revenue Over Time</h3>}>
          {revenueChartData.length === 0 ? (
            <p className="py-12 text-center text-xs text-content-secondary">
              No verified payments recorded in this period.
            </p>
          ) : (
            <AreaChart data={revenueChartData} xKey="month" yKey="revenue" isCurrency />
          )}
        </Card>

        <Card header={<h3 className="text-sm font-semibold">Sales Pipeline Distribution</h3>}>
          <BarChart data={pipelineChartData} xKey="stage" yKey="count" />
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card
          header={
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">Recent Closed Deals</h3>
              <button
                type="button"
                onClick={() => navigate('/admin/deals')}
                className="text-xs font-medium text-accent-600 hover:underline"
              >
                View all
              </button>
            </div>
          }
          padding="none"
        >
          <div className="divide-y divide-surface-border dark:divide-surface-dark-border">
            {deals.length === 0 ? (
              <p className="p-6 text-center text-xs text-content-secondary">No deals yet.</p>
            ) : (
              deals.slice(0, 5).map((deal) => (
                <div key={deal.id} className="flex items-center justify-between px-5 py-3 text-xs">
                  <div>
                    <p className="font-medium text-content-primary dark:text-content-dark-primary">
                      {deal.organization_name}
                    </p>
                    <p className="text-content-secondary">
                      {deal.employee?.profile?.full_name || 'Employee'} · {formatDate(deal.closed_at)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold tabular-nums">
                      {formatCurrency(deal.total_project_amount)}
                    </p>
                    <p className="text-2xs text-emerald-600">
                      Paid: {formatCurrency(deal.verified_paid || 0)}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>

        <Card
          header={
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">Employee Leaderboard</h3>
              <button
                type="button"
                onClick={() => navigate('/admin/performance')}
                className="text-xs font-medium text-accent-600 hover:underline"
              >
                Full report
              </button>
            </div>
          }
          padding="none"
        >
          <div className="divide-y divide-surface-border dark:divide-surface-dark-border">
            {perf.length === 0 ? (
              <p className="p-6 text-center text-xs text-content-secondary">
                No employee performance data yet.
              </p>
            ) : (
              perf.slice(0, 5).map((p) => (
                <div key={p.employeeId} className="flex items-center justify-between px-5 py-3 text-xs">
                  <div className="flex items-center gap-2.5">
                    <UserCheck className="h-4 w-4 text-accent-600" />
                    <div>
                      <p className="font-medium text-content-primary dark:text-content-dark-primary">
                        {p.employeeName}
                      </p>
                      <p className="text-content-secondary">
                        {p.leadsAssigned} leads · {p.dealsClosed} deals
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="success">{p.conversionRate.toFixed(1)}%</Badge>
                    <span className="font-semibold tabular-nums">
                      {formatCurrency(p.verifiedRevenue)}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>

      {stats && stats.pendingVerificationAmount > 0 && (
        <Card className="border-amber-200 bg-amber-50/40 dark:border-amber-900/50 dark:bg-amber-950/20">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="h-5 w-5 text-amber-600" />
              <div>
                <p className="text-sm font-semibold">Pending Payment Verifications</p>
                <p className="text-xs text-content-secondary">
                  {formatCurrency(stats.pendingVerificationAmount)} in submitted advances are
                  awaiting your verification.
                </p>
              </div>
            </div>
            <Button size="sm" onClick={() => navigate('/admin/payments/verify')}>
              Review Queue
            </Button>
          </div>
        </Card>
      )}
    </div>
  )
}
