import { FolderKanban } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { PROJECT_STATUSES } from '../../../lib/constants'
import { formatCurrency, formatDate } from '../../../lib/utils'
import { PageHeader } from '../../../components/layout/PageHeader'
import { Badge } from '../../../components/ui/Badge'
import { ProgressBar } from '../../../components/ui/ProgressBar'
import { Skeleton } from '../../../components/ui/Skeleton'
import { EmptyState } from '../../../components/ui/EmptyState'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../../../components/ui/Table'
import { useProjects } from '../hooks/useProjects'

export function ProjectListPage() {
  const navigate = useNavigate()
  const { data: projects = [], isLoading } = useProjects()

  return (
    <div className="space-y-4">
      <PageHeader
        title="Projects"
        description="Track active client projects, completion percentages, and post-completion 10% calculations."
      />

      {isLoading ? (
        <Skeleton variant="table-row" count={5} />
      ) : projects.length === 0 ? (
        <EmptyState
          icon={<FolderKanban className="h-5 w-5" />}
          title="No projects yet"
          description="Projects are automatically created when an advance payment is verified."
        />
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Organization</TableHead>
              <TableHead>Service</TableHead>
              <TableHead>Employee</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Progress</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Start Date</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {projects.map((p) => {
              const st = PROJECT_STATUSES.find((s) => s.value === p.status)
              return (
                <TableRow key={p.id} onClick={() => navigate(`/admin/projects/${p.id}`)}>
                  <TableCell className="font-medium text-xs sm:text-sm">
                    {p.organization_name}
                  </TableCell>
                  <TableCell className="text-xs text-content-secondary">
                    {p.service_description || '—'}
                  </TableCell>
                  <TableCell className="text-xs">
                    {p.employee?.profile?.full_name || '—'}
                  </TableCell>
                  <TableCell className="text-xs font-semibold tabular-nums">
                    {formatCurrency(p.total_amount)}
                  </TableCell>
                  <TableCell className="w-40">
                    <ProgressBar
                      value={p.completion_percentage}
                      variant={p.completion_percentage === 100 ? 'success' : 'default'}
                      showLabel
                    />
                  </TableCell>
                  <TableCell>
                    <Badge variant={st?.badge || 'default'}>{st?.label || p.status}</Badge>
                  </TableCell>
                  <TableCell className="text-xs text-content-secondary">
                    {formatDate(p.start_date)}
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      )}
    </div>
  )
}
