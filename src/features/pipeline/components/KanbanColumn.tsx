import { useDroppable } from '@dnd-kit/core'
import type { LeadWithDetails } from '../../../lib/types'
import { formatCurrency } from '../../../lib/utils'
import { KanbanCard } from './KanbanCard'

interface KanbanColumnProps {
  id: string
  label: string
  colorClass: string
  leads: LeadWithDetails[]
}

export function KanbanColumn({ id, label, colorClass, leads }: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id })
  const totalValue = leads.reduce((sum, l) => sum + Number(l.price_quoted || 0), 0)

  return (
    <div
      ref={setNodeRef}
      className={`flex w-72 shrink-0 flex-col rounded-lg border border-surface-border bg-surface-secondary/60 dark:border-surface-dark-border dark:bg-surface-dark-tertiary/30 ${
        isOver ? 'ring-2 ring-accent-500/40 bg-accent-50/20' : ''
      }`}
    >
      <div className="border-b border-surface-border p-3 dark:border-surface-dark-border">
        <div className="flex items-center justify-between gap-2">
          <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${colorClass}`}>
            {label}
          </span>
          <span className="text-xs font-semibold tabular-nums text-content-secondary">
            {leads.length}
          </span>
        </div>
        {totalValue > 0 && (
          <p className="mt-1.5 text-2xs font-medium tabular-nums text-content-tertiary">
            Value: {formatCurrency(totalValue)}
          </p>
        )}
      </div>

      <div className="flex-1 space-y-2 overflow-y-auto p-2.5 max-h-[68vh]">
        {leads.length === 0 ? (
          <p className="py-6 text-center text-2xs text-content-tertiary">Drop leads here</p>
        ) : (
          leads.slice(0, 40).map((lead) => <KanbanCard key={lead.id} lead={lead} />)
        )}
      </div>
    </div>
  )
}
