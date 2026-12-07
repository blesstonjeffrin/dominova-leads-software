import { useState } from 'react'
import { Kanban, Table as TableIcon } from 'lucide-react'
import { useAuthStore } from '../../../stores/authStore'
import { useEmployees } from '../../employees/hooks/useEmployees'
import { useMovePipelineStage, usePipeline } from '../hooks/usePipeline'
import { PageHeader } from '../../../components/layout/PageHeader'
import { Button } from '../../../components/ui/Button'
import { Select } from '../../../components/ui/Select'
import { SearchInput } from '../../../components/ui/SearchInput'
import { Skeleton } from '../../../components/ui/Skeleton'
import { KanbanBoard } from '../components/KanbanBoard'
import { PipelineTable } from '../components/PipelineTable'

export function PipelinePage() {
  const role = useAuthStore((s) => s.role)
  const isAdmin = role === 'admin'
  const [view, setView] = useState<'kanban' | 'table'>('kanban')
  const [employeeFilter, setEmployeeFilter] = useState('')
  const [search, setSearch] = useState('')

  const { data: employees = [] } = useEmployees('active')
  const { data: leads = [], isLoading } = usePipeline(employeeFilter || undefined)
  const moveStage = useMovePipelineStage()

  const filtered = leads.filter((l) =>
    !search.trim()
      ? true
      : l.organization_name.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-4">
      <PageHeader
        title={isAdmin ? 'Sales Pipeline' : 'My Sales Pipeline'}
        description="Track lead progression from initial assignment through deal closure."
        actions={
          <div className="flex items-center gap-1 rounded-md border border-surface-border bg-white p-0.5 dark:border-surface-dark-border dark:bg-surface-dark-secondary">
            <Button
              size="sm"
              variant={view === 'kanban' ? 'secondary' : 'ghost'}
              icon={<Kanban className="h-3.5 w-3.5" />}
              onClick={() => setView('kanban')}
            >
              Kanban
            </Button>
            <Button
              size="sm"
              variant={view === 'table' ? 'secondary' : 'ghost'}
              icon={<TableIcon className="h-3.5 w-3.5" />}
              onClick={() => setView('table')}
            >
              Table
            </Button>
          </div>
        }
      />

      <div className="flex flex-wrap items-center gap-3">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Filter by organization..."
          className="sm:w-64"
        />
        {isAdmin && (
          <div className="w-52">
            <Select
              size="sm"
              value={employeeFilter}
              placeholder="All Employees"
              onChange={(e) => setEmployeeFilter(e.target.value)}
              options={employees.map((e) => ({
                value: e.id,
                label: e.profile?.full_name || e.employee_code,
              }))}
            />
          </div>
        )}
      </div>

      {isLoading ? (
        <Skeleton variant="rect" height="400px" />
      ) : view === 'kanban' ? (
        <KanbanBoard
          leads={filtered}
          onMoveStage={(leadId, fromStage, toStage) =>
            moveStage.mutate({ leadId, fromStage, toStage })
          }
        />
      ) : (
        <PipelineTable
          leads={filtered}
          onMoveStage={(leadId, fromStage, toStage) =>
            moveStage.mutate({ leadId, fromStage, toStage })
          }
        />
      )}
    </div>
  )
}
