import { Info, TrendingUp } from 'lucide-react'
import { formatCurrency } from '../../../lib/utils'
import { useAuthStore } from '../../../stores/authStore'
import { PageHeader } from '../../../components/layout/PageHeader'
import { Card } from '../../../components/ui/Card'
import { Badge } from '../../../components/ui/Badge'
import { Skeleton } from '../../../components/ui/Skeleton'
import { BarChart } from '../../../components/charts/BarChart'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../../../components/ui/Table'
import { usePerformance } from '../hooks/usePerformance'
import { useFinancialAdjustments } from '../../projects/hooks/useProjects'

export function PerformancePage() {
  const role = useAuthStore((s) => s.role)
  const { data: metrics = [], isLoading } = usePerformance()
  const { data: adjustments = [] } = useFinancialAdjustments()

  const chartData = metrics.map((m) => ({
    name: m.employeeName.split(' ')[0],
    revenue: m.verifiedRevenue,
  }))

  return (
    <div className="space-y-6">
      <PageHeader
        title={role === 'admin' || role === 'higher_official' ? 'Employee Performance' : 'My Performance'}
        description="Track lead conversion, follow-up completion, verified revenue, and configurable 10% calculations."
      />

      {isLoading ? (
        <Skeleton variant="table-row" count={5} />
      ) : (
        <>
          <Card header={<h3 className="text-sm font-semibold">Performance Breakdown</h3>} padding="none">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Employee</TableHead>
                  <TableHead>Assigned</TableHead>
                  <TableHead>Contacted</TableHead>
                  <TableHead>Interested</TableHead>
                  <TableHead>Follow-ups Done</TableHead>
                  <TableHead>Deals Closed</TableHead>
                  <TableHead>Project Value</TableHead>
                  <TableHead>Verified Revenue</TableHead>
                  <TableHead>Conversion</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {metrics.map((m) => (
                  <TableRow key={m.employeeId}>
                    <TableCell>
                      <p className="font-medium text-xs sm:text-sm">{m.employeeName}</p>
                      <p className="font-mono text-2xs text-content-secondary">{m.employeeCode}</p>
                    </TableCell>
                    <TableCell className="tabular-nums text-xs">{m.leadsAssigned}</TableCell>
                    <TableCell className="tabular-nums text-xs">{m.leadsContacted}</TableCell>
                    <TableCell className="tabular-nums text-xs">{m.interestedLeads}</TableCell>
                    <TableCell className="tabular-nums text-xs">{m.followUpsCompleted}</TableCell>
                    <TableCell className="tabular-nums text-xs font-medium">{m.dealsClosed}</TableCell>
                    <TableCell className="tabular-nums text-xs">
                      {formatCurrency(m.totalProjectValue)}
                    </TableCell>
                    <TableCell className="tabular-nums text-xs font-semibold text-emerald-600">
                      {formatCurrency(m.verifiedRevenue)}
                    </TableCell>
                    <TableCell>
                      <Badge variant={m.conversionRate >= 5 ? 'success' : 'outline'}>
                        {m.conversionRate.toFixed(1)}%
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>

          {chartData.length > 0 && (
            <Card header={<h3 className="text-sm font-semibold">Employee-wise Verified Revenue</h3>}>
              <BarChart data={chartData} xKey="name" yKey="revenue" isCurrency />
            </Card>
          )}

          <Card
            header={
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-accent-600" />
                <h3 className="text-sm font-semibold">10% Post-Completion Calculations</h3>
              </div>
            }
          >
            <div className="mb-4 flex items-start gap-2 rounded-md border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-300">
              <Info className="h-4 w-4 shrink-0 mt-0.5" />
              <span>
                Calculated automatically when a project reaches 100% completion (e.g. ₹10,000 × 10%
                = ₹1,000). Never counted as collected revenue unless a verified payment is recorded.
              </span>
            </div>

            {adjustments.length === 0 ? (
              <p className="text-xs text-content-secondary">
                No completed projects with 10% calculations yet.
              </p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Project</TableHead>
                    <TableHead>Employee</TableHead>
                    <TableHead>Project Amount</TableHead>
                    <TableHead>%</TableHead>
                    <TableHead>Calculated Amount</TableHead>
                    <TableHead>Rule Type</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {adjustments.map((adj) => (
                    <TableRow key={adj.id}>
                      <TableCell className="text-xs font-medium">
                        {adj.project?.organization_name || 'Project'}
                      </TableCell>
                      <TableCell className="text-xs">
                        {adj.employee?.profile?.full_name || '—'}
                      </TableCell>
                      <TableCell className="text-xs tabular-nums">
                        {formatCurrency(adj.project_amount)}
                      </TableCell>
                      <TableCell className="text-xs tabular-nums">
                        {adj.adjustment_percentage}%
                      </TableCell>
                      <TableCell className="text-xs font-semibold tabular-nums text-accent-600">
                        {formatCurrency(adj.calculated_amount)}
                      </TableCell>
                      <TableCell className="text-xs text-content-secondary">
                        {adj.adjustment_type.replace(/_/g, ' ')}
                      </TableCell>
                      <TableCell>
                        <Badge variant={adj.status === 'collected' ? 'success' : 'warning'}>
                          {adj.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </Card>
        </>
      )}
    </div>
  )
}
