import { useState } from 'react'
import { Bell, CheckCheck } from 'lucide-react'
import { PageHeader } from '../../../components/layout/PageHeader'
import { Button } from '../../../components/ui/Button'
import { Tabs } from '../../../components/ui/Tabs'
import { EmptyState } from '../../../components/ui/EmptyState'
import { Skeleton } from '../../../components/ui/Skeleton'
import { useNotifications } from '../hooks/useNotifications'
import { NotificationItem } from '../components/NotificationItem'

export function NotificationsPage() {
  const [tab, setTab] = useState('all')
  const { notifications, unreadCount, isLoading, markAsRead, markAllAsRead } = useNotifications()

  const filtered =
    tab === 'unread' ? notifications.filter((n) => !n.is_read) : notifications

  return (
    <div>
      <PageHeader
        title="Notifications"
        description="Stay updated on lead allocations, follow-ups, payments, and project milestones."
        actions={
          unreadCount > 0 && (
            <Button
              variant="outline"
              size="sm"
              icon={<CheckCheck className="h-4 w-4" />}
              onClick={() => markAllAsRead.mutate()}
              loading={markAllAsRead.isPending}
            >
              Mark all as read
            </Button>
          )
        }
      />

      <Tabs
        className="mb-4"
        activeTab={tab}
        onChange={setTab}
        tabs={[
          { value: 'all', label: 'All', count: notifications.length },
          { value: 'unread', label: 'Unread', count: unreadCount },
        ]}
      />

      {isLoading ? (
        <Skeleton variant="table-row" count={5} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Bell className="h-5 w-5" />}
          title={tab === 'unread' ? 'No unread notifications' : 'No notifications yet'}
          description="You will see updates about leads, follow-ups, and payments here."
        />
      ) : (
        <div className="space-y-2.5">
          {filtered.map((n) => (
            <NotificationItem
              key={n.id}
              notification={n}
              onMarkRead={(id) => markAsRead.mutate(id)}
            />
          ))}
        </div>
      )}
    </div>
  )
}
