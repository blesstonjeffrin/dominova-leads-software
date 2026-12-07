import { Bell, CheckCircle2, CreditCard, FolderCheck, UserPlus } from 'lucide-react'
import { cn, formatRelativeTime } from '../../../lib/utils'
import type { Notification } from '../../../lib/types'
import { Badge } from '../../../components/ui/Badge'

function getNotificationIcon(type: string) {
  switch (type) {
    case 'lead_allocation':
    case 'lead_reassignment':
      return <UserPlus className="h-4 w-4 text-accent-600" />
    case 'payment_verification':
    case 'payment_submitted':
      return <CreditCard className="h-4 w-4 text-emerald-600" />
    case 'project_completed':
      return <FolderCheck className="h-4 w-4 text-blue-600" />
    default:
      return <Bell className="h-4 w-4 text-content-secondary" />
  }
}

export function NotificationItem({
  notification,
  onMarkRead,
}: {
  notification: Notification
  onMarkRead: (id: string) => void
}) {
  return (
    <div
      onClick={() => !notification.is_read && onMarkRead(notification.id)}
      className={cn(
        'flex items-start gap-3 rounded-lg border p-4 transition-colors cursor-pointer',
        notification.is_read
          ? 'border-surface-border bg-white dark:border-surface-dark-border dark:bg-surface-dark-secondary'
          : 'border-accent-200 bg-accent-50/30 dark:border-accent-900/50 dark:bg-accent-950/20'
      )}
    >
      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-surface-secondary dark:bg-surface-dark-tertiary">
        {getNotificationIcon(notification.type)}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm font-medium text-content-primary dark:text-content-dark-primary">
            {notification.title}
          </p>
          <div className="flex items-center gap-2 shrink-0">
            {!notification.is_read ? (
              <Badge variant="info" size="sm" dot>
                Unread
              </Badge>
            ) : (
              <CheckCircle2 className="h-3.5 w-3.5 text-content-tertiary" />
            )}
            <span className="text-xs text-content-tertiary dark:text-content-dark-tertiary">
              {formatRelativeTime(notification.created_at)}
            </span>
          </div>
        </div>
        <p className="mt-1 text-xs text-content-secondary dark:text-content-dark-secondary">
          {notification.message}
        </p>
      </div>
    </div>
  )
}
