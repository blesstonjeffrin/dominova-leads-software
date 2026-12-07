import { RotateCcw } from 'lucide-react'
import type { EmployeeWithProfile, LeadFilters as LeadFiltersType, LeadImportBatch } from '../../../lib/types'
import { PIPELINE_STAGES, RESPONSE_STATUSES } from '../../../lib/constants'
import { SearchInput } from '../../../components/ui/SearchInput'
import { Select } from '../../../components/ui/Select'
import { Button } from '../../../components/ui/Button'

interface LeadFiltersProps {
  filters: LeadFiltersType
  onChange: (next: LeadFiltersType) => void
  isAdmin?: boolean
  employees?: EmployeeWithProfile[]
  batches?: LeadImportBatch[]
}

export function LeadFilters({
  filters,
  onChange,
  isAdmin = false,
  employees = [],
  batches = [],
}: LeadFiltersProps) {
  const handleReset = () => {
    onChange({ page: 1, per_page: filters.per_page || 25 })
  }

  return (
    <div className="flex flex-wrap items-center gap-2.5 rounded-lg border border-surface-border bg-white p-3 dark:border-surface-dark-border dark:bg-surface-dark-secondary">
      <div className="w-full sm:w-64">
        <SearchInput
          value={filters.search || ''}
          onSearch={(val) => onChange({ ...filters, search: val, page: 1 })}
          placeholder="Search organization or phone..."
        />
      </div>

      <div className="w-40">
        <Select
          size="sm"
          value={filters.response_status || 'all'}
          onChange={(e) => onChange({ ...filters, response_status: e.target.value, page: 1 })}
          options={[
            { value: 'all', label: 'All Responses' },
            ...RESPONSE_STATUSES.map((r) => ({ value: r.value, label: r.label })),
          ]}
        />
      </div>

      <div className="w-44">
        <Select
          size="sm"
          value={filters.pipeline_stage || 'all'}
          onChange={(e) => onChange({ ...filters, pipeline_stage: e.target.value, page: 1 })}
          options={[
            { value: 'all', label: 'All Pipeline Stages' },
            ...PIPELINE_STAGES.map((s) => ({ value: s.value, label: s.label })),
          ]}
        />
      </div>

      {isAdmin && (
        <>
          <div className="w-44">
            <Select
              size="sm"
              value={filters.assignee_id || ''}
              onChange={(e) => onChange({ ...filters, assignee_id: e.target.value || undefined, page: 1 })}
              placeholder="All Employees"
              options={[
                { value: 'unallocated', label: 'Unallocated Only' },
                ...employees.map((emp) => ({
                  value: emp.id,
                  label: emp.profile?.full_name || emp.employee_code,
                })),
              ]}
            />
          </div>
          {batches.length > 0 && (
            <div className="w-48">
              <Select
                size="sm"
                value={filters.batch_id || ''}
                onChange={(e) => onChange({ ...filters, batch_id: e.target.value || undefined, page: 1 })}
                placeholder="All Lead Projects"
                options={batches.map((b) => ({
                  value: b.id,
                  label: b.project_name || b.file_name,
                }))}
              />
            </div>
          )}
        </>
      )}

      <Button
        size="sm"
        variant="ghost"
        icon={<RotateCcw className="h-3.5 w-3.5" />}
        onClick={handleReset}
      >
        Reset
      </Button>
    </div>
  )
}
