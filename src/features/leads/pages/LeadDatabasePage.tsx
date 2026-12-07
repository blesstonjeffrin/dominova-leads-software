import { useCallback, useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, Database, FileSpreadsheet } from 'lucide-react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import type { LeadFilters as LeadFiltersType, LeadWithDetails } from '../../../lib/types'
import { useAuthStore } from '../../../stores/authStore'
import { useEmployees } from '../../employees/hooks/useEmployees'
import { useImportBatches } from '../hooks/useLeadImport'
import { useLeads } from '../hooks/useLeads'
import { useReassignLead } from '../hooks/useLeadAllocation'
import { PageHeader } from '../../../components/layout/PageHeader'
import { Button } from '../../../components/ui/Button'
import { Skeleton } from '../../../components/ui/Skeleton'
import { EmptyState } from '../../../components/ui/EmptyState'
import { Modal } from '../../../components/ui/Modal'
import { Select } from '../../../components/ui/Select'
import { LeadFilters } from '../components/LeadFilters'
import { LeadTable } from '../components/LeadTable'
import { LeadCard } from '../components/LeadCard'

export function LeadDatabasePage() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const { role, employee } = useAuthStore()
  const isAdmin = role === 'admin'

  const filters: LeadFiltersType = useMemo(
    () => ({
      page: Math.max(1, Number(searchParams.get('page') || 1)),
      per_page: Number(searchParams.get('per_page') || 25),
      search: searchParams.get('search') || undefined,
      response_status: searchParams.get('response_status') || undefined,
      pipeline_stage: searchParams.get('pipeline_stage') || undefined,
      assignee_id: searchParams.get('assignee_id') || undefined,
      batch_id: searchParams.get('batch_id') || undefined,
    }),
    [searchParams]
  )

  const setFilters = useCallback(
    (
      updater:
        | LeadFiltersType
        | ((prev: LeadFiltersType) => LeadFiltersType)
    ) => {
      const next = typeof updater === 'function' ? updater(filters) : updater
      const params = new URLSearchParams()
      if (next.page && next.page > 1) params.set('page', String(next.page))
      if (next.per_page && next.per_page !== 25) params.set('per_page', String(next.per_page))
      if (next.search) params.set('search', next.search)
      if (next.response_status && next.response_status !== 'all') {
        params.set('response_status', next.response_status)
      }
      if (next.pipeline_stage && next.pipeline_stage !== 'all') {
        params.set('pipeline_stage', next.pipeline_stage)
      }
      if (next.assignee_id) params.set('assignee_id', next.assignee_id)
      if (next.batch_id) params.set('batch_id', next.batch_id)
      setSearchParams(params, { replace: true })
    },
    [filters, setSearchParams]
  )

  const [reassignTarget, setReassignTarget] = useState<LeadWithDetails | null>(null)
  const [newEmployeeId, setNewEmployeeId] = useState('')

  const { data: employees = [] } = useEmployees('active')
  const { data: batches = [] } = useImportBatches()
  const { data: result, isLoading, isFetching } = useLeads({
    ...filters,
    employeeId: isAdmin ? undefined : employee?.id,
  })
  const reassignMutation = useReassignLead()

  const leads = result?.data || []
  const total = result?.total || 0
  const page = result?.page || 1
  const totalPages = result?.total_pages || 1

  const goToPage = (nextPage: number) => {
    setFilters((prev) => ({ ...prev, page: nextPage }))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title={isAdmin ? 'Lead Database' : 'My Assigned Leads'}
        description={
          isAdmin
            ? `${total} total leads across the organization.`
            : `Showing ${total} leads assigned to you.`
        }
        actions={
          isAdmin && (
            <>
              <Button
                variant="outline"
                size="sm"
                icon={<FileSpreadsheet className="h-4 w-4" />}
                onClick={() => navigate('/admin/imports')}
              >
                Import Excel
              </Button>
              <Button size="sm" onClick={() => navigate('/admin/allocation')}>
                Allocate Leads
              </Button>
            </>
          )
        }
      />

      <LeadFilters
        filters={filters}
        onChange={setFilters}
        isAdmin={isAdmin}
        employees={employees}
        batches={batches}
      />

      {isLoading ? (
        <Skeleton variant="table-row" count={8} />
      ) : leads.length === 0 ? (
        <EmptyState
          icon={<Database className="h-5 w-5" />}
          title="No leads found"
          description={
            isAdmin
              ? 'Upload an Excel sheet or adjust your search filters.'
              : 'No leads match your current filters.'
          }
          action={
            isAdmin
              ? { label: 'Import Excel Sheet', onClick: () => navigate('/admin/imports') }
              : undefined
          }
        />
      ) : (
        <>
          <div className="hidden md:block">
            <LeadTable
              leads={leads}
              isAdmin={isAdmin}
              onReassign={(lead) => {
                setReassignTarget(lead)
                setNewEmployeeId(lead.current_assignee_id || '')
              }}
            />
          </div>

          <div className="grid gap-3 md:hidden">
            {leads.map((lead) => (
              <LeadCard key={lead.id} lead={lead} isAdmin={isAdmin} />
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-xs text-content-secondary">
            <span>
              Page {page} of {totalPages} ({total} leads){isFetching ? ' · Loading...' : ''}
            </span>
            <div className="flex items-center gap-2">
              <div className="w-28">
                <Select
                  size="sm"
                  value={String(filters.per_page || 25)}
                  onChange={(e) =>
                    setFilters((prev) => ({
                      ...prev,
                      per_page: Number(e.target.value),
                      page: 1,
                    }))
                  }
                  options={[
                    { value: '25', label: '25 / page' },
                    { value: '50', label: '50 / page' },
                    { value: '100', label: '100 / page' },
                  ]}
                />
              </div>
              <Button
                size="sm"
                variant="outline"
                disabled={page <= 1 || isFetching}
                icon={<ChevronLeft className="h-3.5 w-3.5" />}
                onClick={() => goToPage(page - 1)}
              >
                Prev
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={page >= totalPages || isFetching}
                icon={<ChevronRight className="h-3.5 w-3.5" />}
                iconPosition="right"
                onClick={() => goToPage(page + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        </>
      )}

      <Modal
        isOpen={Boolean(reassignTarget)}
        onClose={() => setReassignTarget(null)}
        title="Reassign Lead"
        description={`Reassign "${reassignTarget?.organization_name}" to another employee.`}
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setReassignTarget(null)}>
              Cancel
            </Button>
            <Button
              loading={reassignMutation.isPending}
              disabled={!newEmployeeId}
              onClick={async () => {
                if (!reassignTarget || !newEmployeeId) return
                await reassignMutation.mutateAsync({
                  leadId: reassignTarget.id,
                  newEmployeeId,
                })
                setReassignTarget(null)
              }}
            >
              Confirm Reassignment
            </Button>
          </>
        }
      >
        <Select
          label="New Employee"
          value={newEmployeeId}
          placeholder="Select employee..."
          onChange={(e) => setNewEmployeeId(e.target.value)}
          options={employees.map((e) => ({
            value: e.id,
            label: `${e.profile?.full_name} (${e.employee_code})`,
          }))}
        />
      </Modal>
    </div>
  )
}
