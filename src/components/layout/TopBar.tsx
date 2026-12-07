import { LogOut, Menu, Moon, Settings, Sun, User } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../stores/authStore'
import { useUIStore } from '../../stores/uiStore'
import { Avatar } from '../ui/Avatar'
import { Dropdown, type DropdownItem } from '../ui/Dropdown'
import { NotificationBell } from '../feedback/NotificationBell'

export function TopBar({ onSignOut }: { onSignOut: () => void }) {
  const navigate = useNavigate()
  const { profile, role } = useAuthStore()
  const { theme, toggleTheme, setMobileSidebarOpen } = useUIStore()

  const menuItems: DropdownItem[] = [
    {
      label: 'My Profile',
      icon: <User className="h-3.5 w-3.5" />,
      onClick: () => navigate(role === 'admin' ? '/admin/settings' : '/profile'),
    },
    ...(role === 'admin'
      ? [
          {
            label: 'Settings',
            icon: <Settings className="h-3.5 w-3.5" />,
            onClick: () => navigate('/admin/settings'),
          },
        ]
      : []),
    {
      label: 'Sign out',
      icon: <LogOut className="h-3.5 w-3.5" />,
      variant: 'danger',
      separator: true,
      onClick: onSignOut,
    },
  ]

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-surface-border bg-white/90 px-4 backdrop-blur-sm md:px-6 dark:border-surface-dark-border dark:bg-surface-dark-secondary/90">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => setMobileSidebarOpen(true)}
          className="rounded-md p-1.5 text-content-secondary hover:bg-surface-tertiary md:hidden dark:text-content-dark-secondary dark:hover:bg-surface-dark-tertiary"
          aria-label="Open navigation"
        >
          <Menu className="h-5 w-5" />
        </button>
        <span className="text-xs font-medium text-content-secondary md:hidden dark:text-content-dark-secondary">
          Dominova
        </span>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={toggleTheme}
          className="rounded-md p-2 text-content-secondary hover:bg-surface-tertiary hover:text-content-primary dark:text-content-dark-secondary dark:hover:bg-surface-dark-tertiary dark:hover:text-content-dark-primary"
          aria-label="Toggle theme"
          title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>

        <NotificationBell />

        <Dropdown
          trigger={
            <div className="flex items-center gap-2 rounded-md p-1 hover:bg-surface-secondary dark:hover:bg-surface-dark-tertiary">
              <Avatar name={profile?.full_name || 'User'} src={profile?.avatar_url} size="sm" />
              <span className="hidden text-xs font-medium text-content-primary sm:inline dark:text-content-dark-primary">
                {profile?.full_name || 'User'}
              </span>
            </div>
          }
          items={menuItems}
        />
      </div>
    </header>
  )
}
