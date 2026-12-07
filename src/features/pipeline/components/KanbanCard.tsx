import { useDraggable } from '@dnd-kit/core'
import { CSS } from '@dnd-kit/utilities'
import { GripVertical } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import type { LeadWithDetails } from '../../../lib/types'
import { formatCurrency } from '../../../lib/utils'
import { useAuthStore } from '../../../stores/authStore'
import { Avatar } from '../../../components/ui/Avatar'
import { Badge } from '../../../components/ui/Badge'

export function KanbanCard({ lead }: { lead: LeadWithDetails }) {
  const navigate = useNavigate()
  const role = useAuthStore((s) => s.role)
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: lead.id,
    data: { lead },
  })

  const style = {
    transform: CSS.Translate.toString(transform),
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      onClick={() => navigate(role === 'admin' ? `/admin/leads/${lead.id}` : `/leads/${lead.id}`)}
      className={`group rounded-lg border border-surface-border bg-white p-3 shadow-xs transition-shadow hover:shadow-sm cursor-pointer dark:border-surface-dark-border dark:bg-surface-dark-secondary ${
        isDragging ? 'opacity-60 ring-2 ring-accent-500 shadow-md' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs font-semibold text-content-primary line-clamp-2 dark:text-content-dark-primary">
          {lead.organization_name}
        </p>
        <button
          type="button"
          {...listeners}
          {...attributes}
          onClick={(e) => e.stopPropagation()}
          className="cursor-grab rounded p-0.5 text-content-tertiary opacity-0 group-hover:opacity-100 hover:bg-surface-tertiary active:cursor-grabbing"
          aria-label="Drag lead"
        >
          <GripVertical className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="mt-2.5 flex items-center justify-between gap-2">
        <span className="text-xs font-medium tabular-nums text-content-secondary dark:text-content-dark-secondary">
          {lead.price_quoted ? formatCurrency(lead.price_quoted) : 'No quote'}
        </span>
        <div className="flex items-center gap-1.5">
          {lead.interest_percentage !== null && (
            <Badge variant="info" size="sm">
              {lead.interest_percentage}%
            </Badge>
          )}
          {lead.assignee && (
            <Avatar
              name={lead.assignee.profile?.full_name || 'Emp'}
              size="xs"
            />
          )}
        </div>
      </div>
    </div>
  )
}
