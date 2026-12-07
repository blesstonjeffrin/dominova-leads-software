import { ExternalLink, Phone } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import type { LeadWithDetails } from '../../../lib/types'
import { PIPELINE_STAGES, RESPONSE_STATUSES } from '../../../lib/constants'
import { formatCurrency, isValidUrl } from '../../../lib/utils'
import { Card } from '../../../components/ui/Card'
import { Badge } from '../../../components/ui/Badge'

export function LeadCard({
  lead,
  isAdmin = false,
}: {
  lead: LeadWithDetails
  isAdmin?: boolean
}) {
  const navigate = useNavigate()
  const resp = RESPONSE_STATUSES.find((r) => r.value === lead.response_status)
  const stage = PIPELINE_STAGES.find((s) => s.value === lead.pipeline_stage)
  const validGbp = isValidUrl(lead.google_business_url)

  return (
    <Card
      hoverable
      onClick={() => navigate(isAdmin ? `/admin/leads/${lead.id}` : `/leads/${lead.id}`)}
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-content-primary dark:text-content-dark-primary">
            {lead.organization_name}
          </h3>
          <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-content-secondary">
            <Phone className="h-3 w-3" />
            {lead.contact_number || 'Number Not Available'}
          </p>
        </div>
        <span
          className={`inline-flex rounded-full px-2 py-0.5 text-2xs font-medium ${
            stage?.color || 'bg-zinc-100 text-zinc-700'
          }`}
        >
          {stage?.label || lead.pipeline_stage}
        </span>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        {resp && <Badge variant={resp.badge}>{resp.label}</Badge>}
        {lead.is_interested === true && (
          <Badge variant="success">
            Interested {lead.interest_percentage ? `${lead.interest_percentage}%` : ''}
          </Badge>
        )}
        {lead.price_quoted && (
          <Badge variant="outline">{formatCurrency(lead.price_quoted)}</Badge>
        )}
        {validGbp && (
          <a
            href={lead.google_business_url!}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="ml-auto inline-flex items-center gap-1 text-xs font-medium text-accent-600"
          >
            GBP <ExternalLink className="h-3 w-3" />
          </a>
        )}
      </div>
    </Card>
  )
}
