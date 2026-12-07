import { useState } from 'react'
import { ArrowLeft, CalendarPlus, ExternalLink, Phone } from 'lucide-react'
import { useNavigate, useParams } from 'react-router-dom'
import type { PipelineStage } from '../../../lib/types'
import { PIPELINE_STAGES } from '../../../lib/constants'
import { formatDateTime, isValidUrl } from '../../../lib/utils'
import { useAuthStore } from '../../../stores/authStore'
import { useLead, useLeadActivity, useUpdateLead } from '../hooks/useLeads'
import { PageHeader } from '../../../components/layout/PageHeader'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { Select } from '../../../components/ui/Select'
import { Skeleton } from '../../../components/ui/Skeleton'
import { Modal } from '../../../components/ui/Modal'
import { ResponseDropdown } from '../components/ResponseDropdown'
import { InterestTracker } from '../components/InterestTracker'
import { SampleTracker } from '../components/SampleTracker'
import { PriceInput } from '../components/PriceInput'
import { ServiceSelector } from '../components/ServiceSelector'
import { LeadNotes } from '../components/LeadNotes'
import { FollowUpForm } from '../../followups/components/FollowUpForm'

export function LeadDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { role, employee } = useAuthStore()
  const isAdmin = role === 'admin'
  const [followUpModalOpen, setFollowUpModalOpen] = useState(false)

  const { data: lead, isLoading } = useLead(id)
  const { data: activity = [] } = useLeadActivity(id)
  const updateLead = useUpdateLead()

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton variant="rect" height="100px" />
        <Skeleton variant="rect" height="320px" />
      </div>
    )
  }

  if (!lead) {
    return (
      <div className="space-y-3">
        <Button
          variant="ghost"
          size="sm"
          icon={<ArrowLeft className="h-4 w-4" />}
          onClick={() => navigate(isAdmin ? '/admin/leads' : '/leads')}
        >
          Back to Leads
        </Button>
        <p className="text-sm text-content-secondary">Lead not found or access denied.</p>
      </div>
    )
  }

  const validGbp = isValidUrl(lead.google_business_url)

  return (
    <div className="space-y-6">
      <PageHeader
        title={lead.organization_name}
        description={
          lead.assignee
            ? `Assigned to ${lead.assignee.profile?.full_name} (${lead.assignee.employee_code})`
            : 'Unallocated lead'
        }
        breadcrumb={
          <Button
            variant="ghost"
            size="sm"
            icon={<ArrowLeft className="h-4 w-4" />}
            onClick={() => navigate(isAdmin ? '/admin/leads' : '/leads')}
          >
            Back to Leads
          </Button>
        }
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {lead.contact_number ? (
              <a
                href={`tel:${lead.contact_number}`}
                className="inline-flex h-9 items-center gap-1.5 rounded-md border border-surface-border bg-white px-3 text-xs font-medium hover:bg-surface-secondary dark:border-surface-dark-border dark:bg-surface-dark-secondary"
              >
                <Phone className="h-3.5 w-3.5" />
                {lead.contact_number}
              </a>
            ) : (
              <span className="inline-flex h-9 items-center gap-1.5 rounded-md border border-surface-border bg-surface-secondary px-3 text-xs font-medium text-content-secondary dark:border-surface-dark-border dark:bg-surface-dark-tertiary">
                <Phone className="h-3.5 w-3.5" />
                Number Not Available
              </span>
            )}
            {validGbp && (
              <a
                href={lead.google_business_url!}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center gap-1.5 rounded-md bg-accent-600 px-3 text-xs font-medium text-white hover:bg-accent-700"
              >
                <span>Open Google Business Profile</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
            <Button
              size="sm"
              variant="outline"
              icon={<CalendarPlus className="h-4 w-4" />}
              onClick={() => setFollowUpModalOpen(true)}
            >
              Schedule Follow-up
            </Button>
          </div>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left 2 columns: Tracking Controls */}
        <div className="space-y-6 lg:col-span-2">
          <Card header={<h3 className="text-sm font-semibold">Call &amp; Qualification Tracking</h3>}>
            <div className="grid gap-5 sm:grid-cols-2">
              <ResponseDropdown
                value={lead.response_status}
                onChange={(val) =>
                  updateLead.mutate({
                    id: lead.id,
                    updates: {
                      response_status: val,
                      status: lead.status === 'allocated' ? 'in_progress' : lead.status,
                      pipeline_stage:
                        lead.pipeline_stage === 'assigned' || lead.pipeline_stage === 'new_lead'
                          ? 'contacted'
                          : lead.pipeline_stage,
                    },
                    previousLead: lead,
                  })
                }
              />

              <Select
                label="Sales Pipeline Stage"
                value={lead.pipeline_stage}
                onChange={(e) =>
                  updateLead.mutate({
                    id: lead.id,
                    updates: { pipeline_stage: e.target.value as PipelineStage },
                    previousLead: lead,
                  })
                }
                options={PIPELINE_STAGES.map((s) => ({ value: s.value, label: s.label }))}
              />

              <InterestTracker
                isInterested={lead.is_interested}
                interestPercentage={lead.interest_percentage}
                onChangeInterested={(interested) =>
                  updateLead.mutate({
                    id: lead.id,
                    updates: {
                      is_interested: interested,
                      pipeline_stage:
                        interested && lead.pipeline_stage === 'contacted'
                          ? 'interested'
                          : lead.pipeline_stage,
                    },
                    previousLead: lead,
                  })
                }
                onChangePercentage={(pct) =>
                  updateLead.mutate({
                    id: lead.id,
                    updates: { interest_percentage: pct },
                    previousLead: lead,
                  })
                }
              />

              <div className="space-y-4">
                <SampleTracker
                  status={lead.sample_status}
                  sentDate={lead.sample_sent_date}
                  onChange={(status) =>
                    updateLead.mutate({
                      id: lead.id,
                      updates: {
                        sample_status: status,
                        sample_sent_date: status === 'sent' ? new Date().toISOString() : null,
                        sample_sent_by: status === 'sent' ? employee?.id || null : null,
                        pipeline_stage:
                          status === 'sent' &&
                          ['new_lead', 'assigned', 'contacted', 'interested'].includes(
                            lead.pipeline_stage
                          )
                            ? 'sample_sent'
                            : lead.pipeline_stage,
                      },
                      previousLead: lead,
                    })
                  }
                />

                <PriceInput
                  value={lead.price_quoted}
                  quotedDate={lead.price_quoted_date}
                  onSave={(amount) =>
                    updateLead.mutate({
                      id: lead.id,
                      updates: {
                        price_quoted: amount,
                        price_quoted_date: new Date().toISOString(),
                      },
                      previousLead: lead,
                    })
                  }
                />
              </div>
            </div>
          </Card>

          <Card header={<h3 className="text-sm font-semibold">Services Interested In</h3>}>
            <ServiceSelector leadId={lead.id} currentServices={lead.services} />
          </Card>

          <Card header={<h3 className="text-sm font-semibold">Client Discussion Notes</h3>}>
            <LeadNotes leadId={lead.id} />
          </Card>
        </div>

        {/* Right column: Activity Log */}
        <div className="space-y-6">
          <Card header={<h3 className="text-sm font-semibold">Activity History</h3>}>
            {activity.length === 0 ? (
              <p className="text-xs text-content-secondary">No activity recorded yet.</p>
            ) : (
              <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
                {activity.map((log) => (
                  <div
                    key={log.id}
                    className="border-l-2 border-accent-200 pl-3 text-xs dark:border-accent-900"
                  >
                    <p className="font-medium text-content-primary dark:text-content-dark-primary">
                      {log.field_changed
                        ? `Updated ${log.field_changed.replace(/_/g, ' ')}`
                        : log.action.replace(/_/g, ' ')}
                    </p>
                    {log.new_value && (
                      <p className="mt-0.5 text-content-secondary">
                        {log.old_value ? `${log.old_value} → ` : ''}
                        <span className="font-medium">{log.new_value}</span>
                      </p>
                    )}
                    <p className="mt-1 text-2xs text-content-tertiary">
                      {log.performer?.full_name || 'User'} · {formatDateTime(log.created_at)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>

      <Modal
        isOpen={followUpModalOpen}
        onClose={() => setFollowUpModalOpen(false)}
        title="Schedule Follow-up"
      >
        <FollowUpForm
          defaultLeadId={lead.id}
          onSuccess={() => setFollowUpModalOpen(false)}
          onCancel={() => setFollowUpModalOpen(false)}
        />
      </Modal>
    </div>
  )
}
