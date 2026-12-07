import { NavLink } from 'react-router-dom'
import { Gem, LogOut, X } from 'lucide-react'
import { cn } from '../../lib/utils'
import { useAuthStore } from '../../stores/authStore'
import { useUIStore } from '../../stores/uiStore'
import { getNavForRole } from './Sidebar'

export function MobileNav({ onSignOut }: { onSignOut: () => void }) {
  const { role, protectedAccess } = useAuthStore()
  const { mobileSidebarOpen, setMobileSidebarOpen } = useUIStore()
  const navGroups = getNavForRole(role, protectedAccess?.sections || [])

  if (!mobileSidebarOpen) return null

  return (
    <div className="fixed inset-0 z-50 md:hidden">
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-xs"
        onClick={() => setMobileSidebarOpen(false)}
      />
      <aside className="relative z-10 flex h-full w-72 flex-col bg-white shadow-xl animate-slide-right dark:bg-surface-dark-secondary">
        <div className="flex h-14 items-center justify-between border-b border-surface-border px-4 dark:border-surface-dark-border">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-accent-600 text-white">
              <Gem className="h-4 w-4" />
            </div>
            <span className="text-sm font-semibold text-content-primary dark:text-content-dark-primary">
              Dominova
            </span>
          </div>
          <button
            type="button"
            onClick={() => setMobileSidebarOpen(false)}
            className="rounded-md p-1.5 text-content-tertiary hover:bg-surface-tertiary"
            aria-label="Close navigation"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
          {navGroups.map((group) => (
            <div key={group.title} className="space-y-1">
              <p className="px-2.5 text-2xs font-semibold uppercase tracking-wider text-content-tertiary dark:text-content-dark-tertiary">
                {group.title}
              </p>
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.end}
                      onClick={() => setMobileSidebarOpen(false)}
                      className={({ isActive }) =>
                        cn(
                          'flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm font-medium',
                          isActive
                            ? 'bg-accent-50 text-accent-700 dark:bg-accent-950/50 dark:text-accent-300'
                            : 'text-content-secondary hover:bg-surface-secondary dark:text-content-dark-secondary dark:hover:bg-surface-dark-tertiary'
                        )
                      }
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span>{item.label}</span>
                    </NavLink>
                  )
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="border-t border-surface-border p-3 dark:border-surface-dark-border">
          <button
            type="button"
            onClick={() => {
              setMobileSidebarOpen(false)
              onSignOut()
            }}
            className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-danger-600 hover:bg-danger-50 dark:hover:bg-red-950/30"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign out</span>
          </button>
        </div>
      </aside>
    </div>
  )
}
