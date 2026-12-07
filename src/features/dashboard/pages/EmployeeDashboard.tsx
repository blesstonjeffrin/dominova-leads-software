import { Calendar, CheckCircle2, Clock, Target, TrendingUp } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../../stores/authStore'
import { useEmployeeStats } from '../../employees/hooks/useEmployees'
import { useFollowUps } from '../../followups/hooks/useFollowUps'
import { useLeads } from '../../leads/hooks/useLeads'
import { formatDate } from '../../../lib/utils'
import { PageHeader } from '../../../components/layout/PageHeader'
import { MetricCard } from '../../../components/charts/MetricCard'
import { Card } from '../../../components/ui/Card'
import { Badge } from '../../../components/ui/Badge'
import { Button } from '../../../components/ui/Button'
import { Skeleton } from '../../../components/ui/Skeleton'

export function EmployeeDashboard() {
  const navigate = useNavigate()
  const { profile, employee } = useAuthStore()
  const { data: stats, isLoading } = useEmployeeStats(employee?.id)
  const { data: todayFollowUps = [] } = useFollowUps('today')
  const { data: overdueFollowUps = [] } = useFollowUps('overdue')
  const { data: upcomingFollowUps = [] } = useFollowUps('upcoming')
  const { data: leadsResult } = useLeads({ per_page: 5, employeeId: employee?.id })

  const recentLeads = leadsResult?.data || []

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome, ${profile?.full_name || 'Team Member'}`}
        description="Your daily workspace for assigned leads, follow-ups, and personal sales targets."
        actions={
          <Button size="sm" onClick={() => navigate('/leads')}>
            Open My Leads
          </Button>
        }
      />

      {isLoading || !stats ? (
        <Skeleton variant="card" count={4} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <MetricCard
            label="My Assigned Leads"
            value={stats.assignedLeads}
            subtitle={`${stats.activeLeads} active`}
            icon={<Target className="h-4 w-4" />}
          />
          <MetricCard
            label="Interested Leads"
            value={stats.interestedLeads}
            subtitle={`${stats.contactedLeads} contacted`}
            icon={<TrendingUp className="h-4 w-4" />}
          />
          <MetricCard
            label="Deals Closed"
            value={stats.dealsClosed}
            subtitle={`${stats.convertedLeads} converted`}
            icon={<CheckCircle2 className="h-4 w-4" />}
          />
          <MetricCard
            label="Today's Follow-ups"
            value={todayFollowUps.length}
            subtitle={`${overdueFollowUps.length} overdue`}
            icon={<Clock className="h-4 w-4" />}
          />
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card
          header={
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">Follow-up Reminders</h3>
              <button
                type="button"
                onClick={() => navigate('/followups')}
                className="text-xs font-medium text-accent-600 hover:underline"
              >
                Manage all
              </button>
            </div>
          }
        >
          <div className="grid grid-cols-3 gap-3 mb-4 text-center">
            <div className="rounded-md bg-amber-50 p-2.5 dark:bg-amber-950/30">
              <p className="text-lg font-semibold text-amber-700 dark:text-amber-300">
                {todayFollowUps.length}
              </p>
              <p className="text-2xs text-amber-600">Today</p>
            </div>
            <div className="rounded-md bg-red-50 p-2.5 dark:bg-red-950/30">
              <p className="text-lg font-semibold text-red-700 dark:text-red-300">
                {overdueFollowUps.length}
              </p>
              <p className="text-2xs text-red-600">Overdue</p>
            </div>
            <div className="rounded-md bg-blue-50 p-2.5 dark:bg-blue-950/30">
              <p className="text-lg font-semibold text-blue-700 dark:text-blue-300">
                {upcomingFollowUps.length}
              </p>
              <p className="text-2xs text-blue-600">Upcoming</p>
            </div>
          </div>

          <div className="space-y-2">
            {[...overdueFollowUps, ...todayFollowUps].slice(0, 4).map((f) => (
              <div
                key={f.id}
                onClick={() => f.lead?.id && navigate(`/leads/${f.lead.id}`)}
                className="flex items-center justify-between rounded-md border border-surface-border p-2.5 text-xs cursor-pointer hover:bg-surface-secondary dark:border-surface-dark-border dark:hover:bg-surface-dark-tertiary"
              >
                <div className="flex items-center gap-2">
                  <Calendar className="h-3.5 w-3.5 text-content-tertiary" />
                  <div>
                    <p className="font-medium">{f.lead?.organization_name || 'Lead'}</p>
                    <p className="text-2xs text-content-secondary">{f.reason || 'Callback'}</p>
                  </div>
                </div>
                <Badge variant={f.status === 'overdue' ? 'danger' : 'warning'}>
                  {formatDate(f.scheduled_date)}
                </Badge>
              </div>
            ))}
          </div>
        </Card>

        <Card
          header={
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">Recent Assigned Leads</h3>
              <button
                type="button"
                onClick={() => navigate('/leads')}
                className="text-xs font-medium text-accent-600 hover:underline"
              >
                View all
              </button>
            </div>
          }
          padding="none"
        >
          <div className="divide-y divide-surface-border dark:divide-surface-dark-border">
            {recentLeads.length === 0 ? (
              <p className="p-6 text-center text-xs text-content-secondary">
                No leads assigned to you yet.
              </p>
            ) : (
              recentLeads.map((lead) => (
                <div
                  key={lead.id}
                  onClick={() => navigate(`/leads/${lead.id}`)}
                  className="flex items-center justify-between px-5 py-3 text-xs cursor-pointer hover:bg-surface-secondary dark:hover:bg-surface-dark-tertiary"
                >
                  <div>
                    <p className="font-medium">{lead.organization_name}</p>
                    <p className="text-content-secondary">{lead.contact_number || '—'}</p>
                  </div>
                  <Badge variant="outline">{lead.pipeline_stage.replace(/_/g, ' ')}</Badge>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  )
}
