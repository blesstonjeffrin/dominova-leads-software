import {
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import { PIPELINE_STAGES } from '../../../lib/constants'
import type { LeadWithDetails, PipelineStage } from '../../../lib/types'
import { KanbanColumn } from './KanbanColumn'

interface KanbanBoardProps {
  leads: LeadWithDetails[]
  onMoveStage: (leadId: string, fromStage: PipelineStage, toStage: PipelineStage) => void
}

export function KanbanBoard({ leads, onMoveStage }: KanbanBoardProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } })
  )

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (!over) return

    const lead = active.data.current?.lead as LeadWithDetails | undefined
    const targetStage = over.id as PipelineStage
    if (!lead || lead.pipeline_stage === targetStage) return

    onMoveStage(lead.id, lead.pipeline_stage, targetStage)
  }

  return (
    <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
      <div className="flex gap-3 overflow-x-auto pb-4">
        {PIPELINE_STAGES.map((stage) => {
          const columnLeads = leads.filter((l) => l.pipeline_stage === stage.value)
          return (
            <KanbanColumn
              key={stage.value}
              id={stage.value}
              label={stage.label}
              colorClass={stage.color}
              leads={columnLeads}
            />
          )
        })}
      </div>
    </DndContext>
  )
}
