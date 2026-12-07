import { UserPlus } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { PageHeader } from '../../../components/layout/PageHeader'
import { Card } from '../../../components/ui/Card'
import { Badge } from '../../../components/ui/Badge'
import { Button } from '../../../components/ui/Button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../../../components/ui/Table'
import { formatDateTime } from '../../../lib/utils'
import { ImportWizard } from '../components/ImportWizard'
import { useImportBatches } from '../hooks/useLeadImport'

export function LeadImportPage() {
  const navigate = useNavigate()
  const { data: batches = [] } = useImportBatches()

  return (
    <div className="space-y-6">
      <PageHeader
        title="Excel Lead Imports (Lead Projects)"
        description="Upload each Excel sheet as a named Lead Project so you can filter and allocate leads under that project."
      />

      <ImportWizard />

      <Card header={<h3 className="text-sm font-semibold">Lead Projects &amp; Import History</h3>} padding="none">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Lead Project</TableHead>
              <TableHead>Total</TableHead>
              <TableHead>Imported</TableHead>
              <TableHead>Unallocated</TableHead>
              <TableHead>Invalid</TableHead>
              <TableHead>Duplicates</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Date</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {batches.length === 0 ? (
              <TableRow>
                <TableCell className="text-xs text-content-secondary">
                  No lead projects imported yet.
                </TableCell>
              </TableRow>
            ) : (
              batches.map((b) => (
                <TableRow key={b.id}>
                  <TableCell>
                    <p className="text-xs font-semibold text-content-primary dark:text-content-dark-primary">
                      {b.project_name || b.file_name}
                    </p>
                    <p className="text-2xs text-content-secondary">{b.file_name}</p>
                  </TableCell>
                  <TableCell className="text-xs tabular-nums">{b.total_rows}</TableCell>
                  <TableCell className="text-xs tabular-nums font-medium text-emerald-600">
                    {b.imported_rows}
                  </TableCell>
                  <TableCell className="text-xs tabular-nums font-semibold text-accent-600">
                    {b.unallocated_count ?? 0}
                  </TableCell>
                  <TableCell className="text-xs tabular-nums text-red-600">
                    {b.invalid_rows}
                  </TableCell>
                  <TableCell className="text-xs tabular-nums text-amber-600">
                    {b.duplicate_rows}
                  </TableCell>
                  <TableCell>
                    <Badge variant={b.status === 'completed' ? 'success' : 'danger'}>
                      {b.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-xs text-content-secondary">
                    {formatDateTime(b.created_at)}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      size="sm"
                      variant="outline"
                      icon={<UserPlus className="h-3.5 w-3.5" />}
                      disabled={(b.unallocated_count ?? 0) === 0}
                      onClick={() => navigate(`/admin/allocation?batch=${b.id}`)}
                    >
                      Allocate
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  )
}
