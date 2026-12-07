import { CheckCircle2, Handshake, Target, Users } from 'lucide-react'
import { MetricCard } from '../../../components/charts/MetricCard'
import { formatCurrency } from '../../../lib/utils'

interface EmployeeStatsProps {
  stats: {
    assignedLeads: number
    activeLeads: number
    contactedLeads: number
    interestedLeads: number
    convertedLeads: number
    dealsClosed: number
    totalProjectValue: number
    completedFollowUps: number
    pendingFollowUps: number
  }
}

export function EmployeeStats({ stats }: EmployeeStatsProps) {
  const conversionRate =
    stats.assignedLeads > 0
      ? ((stats.convertedLeads / stats.assignedLeads) * 100).toFixed(1)
      : '0.0'

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <MetricCard
        label="Assigned Leads"
        value={stats.assignedLeads}
        subtitle={`${stats.activeLeads} active`}
        icon={<Target className="h-4 w-4" />}
      />
      <MetricCard
        label="Interested Leads"
        value={stats.interestedLeads}
        subtitle={`${stats.contactedLeads} contacted`}
        icon={<Users className="h-4 w-4" />}
      />
      <MetricCard
        label="Deals Closed"
        value={stats.dealsClosed}
        subtitle={`${conversionRate}% conversion`}
        icon={<Handshake className="h-4 w-4" />}
      />
      <MetricCard
        label="Project Value"
        value={formatCurrency(stats.totalProjectValue)}
        subtitle={`${stats.completedFollowUps} follow-ups done`}
        icon={<CheckCircle2 className="h-4 w-4" />}
      />
    </div>
  )
}
