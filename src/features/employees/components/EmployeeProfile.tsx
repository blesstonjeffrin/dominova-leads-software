import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Calendar, Mail, Phone, UserCheck } from 'lucide-react'
import { supabase } from '../../../lib/supabase'
import type { EmployeeWithProfile, FollowUp, Lead } from '../../../lib/types'
import { formatDate } from '../../../lib/utils'
import { Avatar } from '../../../components/ui/Avatar'
import { Badge } from '../../../components/ui/Badge'
import { Card } from '../../../components/ui/Card'
import { Tabs } from '../../../components/ui/Tabs'
import { EmployeeStats } from './EmployeeStats'

interface EmployeeProfileProps {
  employee: EmployeeWithProfile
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

export function EmployeeProfile({ employee, stats }: EmployeeProfileProps) {
  const [tab, setTab] = useState('leads')

  const { data: leads } = useQuery({
    queryKey: ['employee-leads', employee.id],
    queryFn: async () => {
      const { data } = await supabase
        .from('leads')
        .select('*')
        .eq('current_assignee_id', employee.id)
        .order('updated_at', { ascending: false })
        .limit(30)
      return (data || []) as Lead[]
    },
  })

  const { data: followups } = useQuery({
    queryKey: ['employee-followups', employee.id],
    queryFn: async () => {
      const { data } = await supabase
        .from('follow_ups')
        .select('*, lead:leads(id, organization_name)')
        .eq('employee_id', employee.id)
        .order('scheduled_date', { ascending: false })
        .limit(20)
      return (data || []) as FollowUp[]
    },
  })

  return (
    <div className="space-y-6">
      <Card>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <Avatar name={employee.profile?.full_name || 'Employee'} size="lg" />
            <div>
              <div className="flex items-center gap-2.5">
                <h2 className="text-lg font-semibold text-content-primary dark:text-content-dark-primary">
                  {employee.profile?.full_name}
                </h2>
                <Badge
                  variant={employee.status === 'active' ? 'success' : 'warning'}
                  dot
                >
                  {employee.status}
                </Badge>
              </div>
              <p className="font-mono text-xs text-content-secondary dark:text-content-dark-secondary">
                {employee.employee_code}
                {employee.profile?.username ? ` · @${employee.profile.username}` : ''}
              </p>
              <div className="mt-2 flex flex-wrap gap-4 text-xs text-content-secondary dark:text-content-dark-secondary">
                <span className="inline-flex items-center gap-1">
                  <Mail className="h-3.5 w-3.5" />
                  {employee.profile?.email || '—'}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Phone className="h-3.5 w-3.5" />
                  {employee.contact_number || '—'}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" />
                  Joined {formatDate(employee.joining_date)}
                </span>
                {employee.reporting_manager && (
                  <span className="inline-flex items-center gap-1">
                    <UserCheck className="h-3.5 w-3.5" />
                    Reports to {employee.reporting_manager.profile?.full_name}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </Card>

      <EmployeeStats stats={stats} />

      <Tabs
        activeTab={tab}
        onChange={setTab}
        tabs={[
          { value: 'leads', label: 'Assigned Leads', count: leads?.length },
          { value: 'followups', label: 'Follow-ups', count: followups?.length },
        ]}
      />

      {tab === 'leads' && (
        <Card padding="none">
          <div className="divide-y divide-surface-border dark:divide-surface-dark-border">
            {!leads || leads.length === 0 ? (
              <p className="p-6 text-center text-xs text-content-secondary">
                No leads currently assigned.
              </p>
            ) : (
              leads.map((lead) => (
                <div key={lead.id} className="flex items-center justify-between px-4 py-3 text-sm">
                  <div>
                    <p className="font-medium">{lead.organization_name}</p>
                    <p className="text-xs text-content-secondary">{lead.contact_number || '—'}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">{lead.pipeline_stage.replace(/_/g, ' ')}</Badge>
                    {lead.interest_percentage !== null && (
                      <Badge variant="info">{lead.interest_percentage}%</Badge>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>
      )}

      {tab === 'followups' && (
        <Card padding="none">
          <div className="divide-y divide-surface-border dark:divide-surface-dark-border">
            {!followups || followups.length === 0 ? (
              <p className="p-6 text-center text-xs text-content-secondary">
                No follow-ups recorded.
              </p>
            ) : (
              followups.map((f) => (
                <div key={f.id} className="flex items-center justify-between px-4 py-3 text-sm">
                  <div>
                    <p className="font-medium">{f.lead?.organization_name || 'Lead'}</p>
                    <p className="text-xs text-content-secondary">{f.reason || 'Follow-up'}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-content-secondary">
                      {formatDate(f.scheduled_date)}
                    </span>
                    <Badge variant={f.status === 'completed' ? 'success' : 'warning'}>
                      {f.status}
                    </Badge>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>
      )}
    </div>
  )
}
