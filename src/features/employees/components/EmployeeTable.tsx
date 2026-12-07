import { Archive, Edit, Eye, MoreHorizontal, Trash2, UserCheck, UserX } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import type { EmployeeWithProfile } from '../../../lib/types'
import { formatDate } from '../../../lib/utils'
import { Avatar } from '../../../components/ui/Avatar'
import { Badge } from '../../../components/ui/Badge'
import { Dropdown } from '../../../components/ui/Dropdown'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../../../components/ui/Table'

interface EmployeeTableProps {
  employees: EmployeeWithProfile[]
  onEdit: (employee: EmployeeWithProfile) => void
  onStatusChange: (employee: EmployeeWithProfile, status: 'active' | 'inactive' | 'archived') => void
  onDelete: (employee: EmployeeWithProfile) => void
}

export function EmployeeTable({
  employees,
  onEdit,
  onStatusChange,
  onDelete,
}: EmployeeTableProps) {
  const navigate = useNavigate()

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Employee</TableHead>
          <TableHead>ID</TableHead>
          <TableHead>Contact</TableHead>
          <TableHead>Joined</TableHead>
          <TableHead>Manager</TableHead>
          <TableHead>Assigned</TableHead>
          <TableHead>Active</TableHead>
          <TableHead>Converted</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {employees.map((emp) => (
          <TableRow key={emp.id} onClick={() => navigate(`/admin/employees/${emp.id}`)}>
            <TableCell>
              <div className="flex items-center gap-2.5">
                <Avatar name={emp.profile?.full_name || 'Employee'} size="sm" />
                <div>
                  <p className="font-medium text-content-primary dark:text-content-dark-primary">
                    {emp.profile?.full_name}
                  </p>
                  <p className="text-xs text-content-secondary dark:text-content-dark-secondary">
                    {emp.profile?.username ? `@${emp.profile.username}` : emp.profile?.email || '—'}
                  </p>
                </div>
              </div>
            </TableCell>
            <TableCell>
              <span className="font-mono text-xs text-content-secondary dark:text-content-dark-secondary">
                {emp.employee_code}
              </span>
            </TableCell>
            <TableCell className="text-xs">{emp.contact_number || '—'}</TableCell>
            <TableCell className="text-xs whitespace-nowrap">{formatDate(emp.joining_date)}</TableCell>
            <TableCell className="text-xs">
              {emp.reporting_manager?.profile?.full_name || '—'}
            </TableCell>
            <TableCell className="tabular-nums font-medium">{emp.assigned_count ?? 0}</TableCell>
            <TableCell className="tabular-nums">{emp.active_count ?? 0}</TableCell>
            <TableCell className="tabular-nums text-emerald-600 dark:text-emerald-400 font-medium">
              {emp.converted_count ?? 0}
            </TableCell>
            <TableCell>
              <Badge
                variant={
                  emp.status === 'active'
                    ? 'success'
                    : emp.status === 'inactive'
                    ? 'warning'
                    : 'default'
                }
                dot
              >
                {emp.status}
              </Badge>
            </TableCell>
            <TableCell className="text-right">
              <div onClick={(e) => e.stopPropagation()} className="inline-block">
                <Dropdown
                  trigger={
                    <button
                      type="button"
                      className="rounded p-1 text-content-secondary hover:bg-surface-tertiary dark:hover:bg-surface-dark-tertiary"
                    >
                      <MoreHorizontal className="h-4 w-4" />
                    </button>
                  }
                  items={[
                    {
                      label: 'View Profile',
                      icon: <Eye className="h-3.5 w-3.5" />,
                      onClick: () => navigate(`/admin/employees/${emp.id}`),
                    },
                    {
                      label: 'Edit Employee',
                      icon: <Edit className="h-3.5 w-3.5" />,
                      onClick: () => onEdit(emp),
                    },
                    ...(emp.status === 'active'
                      ? [
                          {
                            label: 'Deactivate',
                            icon: <UserX className="h-3.5 w-3.5" />,
                            onClick: () => onStatusChange(emp, 'inactive'),
                          },
                        ]
                      : [
                          {
                            label: 'Reactivate',
                            icon: <UserCheck className="h-3.5 w-3.5" />,
                            onClick: () => onStatusChange(emp, 'active'),
                          },
                        ]),
                    {
                      label: 'Archive',
                      icon: <Archive className="h-3.5 w-3.5" />,
                      onClick: () => onStatusChange(emp, 'archived'),
                    },
                    {
                      label: 'Delete',
                      icon: <Trash2 className="h-3.5 w-3.5" />,
                      variant: 'danger',
                      separator: true,
                      onClick: () => onDelete(emp),
                    },
                  ]}
                />
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
