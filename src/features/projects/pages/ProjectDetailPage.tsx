import { useEffect, useState, type FormEvent } from 'react'
import { ArrowLeft, Info } from 'lucide-react'
import { useNavigate, useParams } from 'react-router-dom'
import { PROJECT_STATUSES } from '../../../lib/constants'
import type { ProjectStatus } from '../../../lib/types'
import { formatCurrency, formatDateTime } from '../../../lib/utils'
import { PageHeader } from '../../../components/layout/PageHeader'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { Select } from '../../../components/ui/Select'
import { Input } from '../../../components/ui/Input'
import { Badge } from '../../../components/ui/Badge'
import { ProgressBar } from '../../../components/ui/ProgressBar'
import { Skeleton } from '../../../components/ui/Skeleton'
import {
  useFinancialAdjustments,
  useProject,
  useProjectProgress,
  useUpdateProjectProgress,
} from '../hooks/useProjects'

export function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { data: project, isLoading } = useProject(id)
  const { data: progress = [] } = useProjectProgress(id)
  const { data: adjustments = [] } = useFinancialAdjustments(id)
  const updateProgress = useUpdateProjectProgress()

  const [pct, setPct] = useState(0)
  const [status, setStatus] = useState<ProjectStatus>('in_progress')
  const [notes, setNotes] = useState('')

  useEffect(() => {
    if (project) {
      setPct(project.completion_percentage)
      setStatus(project.status)
    }
  }, [project])

  if (isLoading) return <Skeleton variant="rect" height="240px" />
  if (!project) return <p className="text-sm text-content-secondary">Project not found.</p>

  const handleUpdate = async (e: FormEvent) => {
    e.preventDefault()
    await updateProgress.mutateAsync({
      projectId: project.id,
      percentage: pct,
      status: pct === 100 ? 'completed' : status,
      notes,
    })
    setNotes('')
  }

  const adj = adjustments[0]
  const preview10Pct = Math.round(Number(project.total_amount) * 0.1 * 100) / 100

  return (
    <div className="space-y-6">
      <PageHeader
        title={project.organization_name}
        description={project.service_description || 'Client Project'}
        breadcrumb={
          <Button
            variant="ghost"
            size="sm"
            icon={<ArrowLeft className="h-4 w-4" />}
            onClick={() => navigate('/admin/projects')}
          >
            Back to Projects
          </Button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card header={<h3 className="text-sm font-semibold">Completion Progress</h3>}>
            <form onSubmit={handleUpdate} className="space-y-4">
              <ProgressBar
                value={pct}
                size="md"
                variant={pct === 100 ? 'success' : 'default'}
                showLabel
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Completion Percentage (0–100%)"
                  type="number"
                  min={0}
                  max={100}
                  value={pct}
                  onChange={(e) => setPct(Math.min(100, Math.max(0, Number(e.target.value))))}
                />
                <Select
                  label="Project Status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as ProjectStatus)}
                  options={PROJECT_STATUSES.map((s) => ({ value: s.value, label: s.label }))}
                />
              </div>
              <Input
                label="Progress Notes"
                placeholder="Milestone completed, deliverables shared..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
              <Button type="submit" loading={updateProgress.isPending}>
                Update Progress
              </Button>
            </form>
          </Card>

          <Card header={<h3 className="text-sm font-semibold">10% Performance / Adjustment Calculation</h3>}>
            <div className="space-y-3 text-xs">
              <div className="flex items-start gap-2 rounded-md border border-amber-200 bg-amber-50 p-3 text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-300">
                <Info className="h-4 w-4 shrink-0 mt-0.5" />
                <span>
                  Configurable 10% rule: does not trigger invoicing or payout until explicitly
                  configured and approved by Admin in Settings.
                </span>
              </div>

              <div className="grid gap-3 sm:grid-cols-3 pt-1">
                <div>
                  <p className="text-content-secondary">Project Amount</p>
                  <p className="mt-0.5 text-sm font-semibold tabular-nums">
                    {formatCurrency(project.total_amount)}
                  </p>
                </div>
                <div>
                  <p className="text-content-secondary">Calculated 10%</p>
                  <p className="mt-0.5 text-sm font-semibold tabular-nums text-accent-600">
                    {formatCurrency(adj ? adj.calculated_amount : preview10Pct)}
                  </p>
                </div>
                <div>
                  <p className="text-content-secondary">Rule Status</p>
                  <div className="mt-0.5">
                    <Badge variant={adj ? 'info' : 'outline'}>
                      {adj ? `${adj.status} (${adj.adjustment_type})` : 'Triggers at 100%'}
                    </Badge>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </div>

        <Card header={<h3 className="text-sm font-semibold">Progress History</h3>}>
          {progress.length === 0 ? (
            <p className="text-xs text-content-secondary">No progress updates yet.</p>
          ) : (
            <div className="space-y-3">
              {progress.map((item) => (
                <div
                  key={item.id}
                  className="border-l-2 border-accent-200 pl-3 text-xs dark:border-accent-900"
                >
                  <p className="font-medium">
                    {item.old_percentage ?? 0}% → {item.new_percentage}% ({item.new_status})
                  </p>
                  {item.notes && <p className="mt-0.5 text-content-secondary">{item.notes}</p>}
                  <p className="mt-1 text-2xs text-content-tertiary">
                    {item.updater?.full_name || 'User'} · {formatDateTime(item.created_at)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}
