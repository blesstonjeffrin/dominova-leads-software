import { useEffect, useRef, useState } from 'react'
import { Bell, CheckCheck } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../stores/authStore'
import { useNotifications } from '../../features/notifications/hooks/useNotifications'
import { cn, formatRelativeTime } from '../../lib/utils'

export function NotificationBell() {
  const navigate = useNavigate()
  const { role } = useAuthStore()
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications()

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="relative rounded-md p-2 text-content-secondary hover:bg-surface-tertiary hover:text-content-primary dark:text-content-dark-secondary dark:hover:bg-surface-dark-tertiary dark:hover:text-content-dark-primary"
        aria-label="Notifications"
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <span className="absolute right-1 top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-danger-600 px-1 text-[10px] font-semibold text-white">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-40 mt-2 w-80 rounded-lg border border-surface-border bg-white shadow-lg animate-fade-in dark:border-surface-dark-border dark:bg-surface-dark-secondary">
          <div className="flex items-center justify-between border-b border-surface-border px-3.5 py-2.5 dark:border-surface-dark-border">
            <span className="text-xs font-semibold text-content-primary dark:text-content-dark-primary">
              Notifications
            </span>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={() => markAllAsRead.mutate()}
                className="inline-flex items-center gap-1 text-2xs font-medium text-accent-600 hover:underline dark:text-accent-400"
              >
                <CheckCheck className="h-3 w-3" />
                Mark all read
              </button>
            )}
          </div>

          <div className="max-h-72 divide-y divide-surface-border overflow-y-auto dark:divide-surface-dark-border">
            {notifications.length === 0 ? (
              <p className="px-4 py-6 text-center text-xs text-content-secondary dark:text-content-dark-secondary">
                No notifications yet
              </p>
            ) : (
              notifications.slice(0, 6).map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => {
                    if (!n.is_read) markAsRead.mutate(n.id)
                    setOpen(false)
                    navigate(role === 'admin' ? '/admin/notifications' : '/notifications')
                  }}
                  className={cn(
                    'flex w-full items-start gap-2.5 px-3.5 py-2.5 text-left transition-colors hover:bg-surface-secondary dark:hover:bg-surface-dark-tertiary',
                    !n.is_read && 'bg-accent-50/40 dark:bg-accent-950/20'
                  )}
                >
                  <span
                    className={cn(
                      'mt-1.5 h-2 w-2 shrink-0 rounded-full',
                      n.is_read ? 'bg-transparent' : 'bg-accent-600'
                    )}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-content-primary dark:text-content-dark-primary">
                      {n.title}
                    </p>
                    <p className="mt-0.5 line-clamp-2 text-xs text-content-secondary dark:text-content-dark-secondary">
                      {n.message}
                    </p>
                    <p className="mt-1 text-2xs text-content-tertiary dark:text-content-dark-tertiary">
                      {formatRelativeTime(n.created_at)}
                    </p>
                  </div>
                </button>
              ))
            )}
          </div>

          <div className="border-t border-surface-border p-2 text-center dark:border-surface-dark-border">
            <button
              type="button"
              onClick={() => {
                setOpen(false)
                navigate(role === 'admin' ? '/admin/notifications' : '/notifications')
              }}
              className="text-xs font-medium text-accent-600 hover:underline dark:text-accent-400"
            >
              View all notifications
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
