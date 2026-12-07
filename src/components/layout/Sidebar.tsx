import { NavLink } from 'react-router-dom'
import {
  BarChart3,
  Bell,
  ChevronLeft,
  ChevronRight,
  Clock,
  CreditCard,
  Database,
  FileSpreadsheet,
  FileText,
  FolderKanban,
  Gem,
  GitBranch,
  Handshake,
  LayoutDashboard,
  LogOut,
  Send,
  Settings,
  ShieldCheck,
  Target,
  TrendingUp,
  User,
  UserPlus,
  Users,
} from 'lucide-react'
import { cn } from '../../lib/utils'
import { ROLES } from '../../lib/constants'
import { useAuthStore } from '../../stores/authStore'
import { useUIStore } from '../../stores/uiStore'
import { Avatar } from '../ui/Avatar'
import { Badge } from '../ui/Badge'

interface NavItem {
  label: string
  to: string
  icon: React.ComponentType<{ className?: string }>
  end?: boolean
}

interface NavGroup {
  title: string
  items: NavItem[]
}

const ADMIN_NAV: NavGroup[] = [
  {
    title: 'Workspace',
    items: [
      { label: 'Overview', to: '/admin', icon: LayoutDashboard, end: true },
      { label: 'Employees', to: '/admin/employees', icon: Users },
      { label: 'Lead Database', to: '/admin/leads', icon: Database },
      { label: 'Excel Imports', to: '/admin/imports', icon: FileSpreadsheet },
      { label: 'Lead Allocation', to: '/admin/allocation', icon: UserPlus },
    ],
  },
  {
    title: 'Sales & Delivery',
    items: [
      { label: 'Sales Pipeline', to: '/admin/pipeline', icon: GitBranch },
      { label: 'Follow-ups', to: '/admin/followups', icon: Clock },
      { label: 'Deals', to: '/admin/deals', icon: Handshake },
      { label: 'Payments', to: '/admin/payments', icon: CreditCard },
      { label: 'Projects', to: '/admin/projects', icon: FolderKanban },
    ],
  },
  {
    title: 'Insights',
    items: [
      { label: 'Performance', to: '/admin/performance', icon: TrendingUp },
      { label: 'Analytics', to: '/admin/analytics', icon: BarChart3 },
      { label: 'Reports', to: '/admin/reports', icon: FileText },
    ],
  },
  {
    title: 'System',
    items: [
      { label: 'Notifications', to: '/admin/notifications', icon: Bell },
      { label: 'Protected Sections', to: '/admin/protected', icon: ShieldCheck },
      { label: 'Settings', to: '/admin/settings', icon: Settings },
    ],
  },
]

const EMPLOYEE_NAV: NavGroup[] = [
  {
    title: 'Daily Work',
    items: [
      { label: 'My Dashboard', to: '/dashboard', icon: LayoutDashboard },
      { label: 'My Leads', to: '/leads', icon: Target },
      { label: 'My Pipeline', to: '/pipeline', icon: GitBranch },
      { label: 'Follow-ups', to: '/followups', icon: Clock },
      { label: 'Samples & Proposals', to: '/samples', icon: Send },
    ],
  },
  {
    title: 'Sales & Account',
    items: [
      { label: 'Payment Submissions', to: '/payments', icon: CreditCard },
      { label: 'My Performance', to: '/performance', icon: TrendingUp },
      { label: 'Notifications', to: '/notifications', icon: Bell },
      { label: 'My Profile', to: '/profile', icon: User },
    ],
  },
]

export function getNavForRole(role: string | null, protectedSections: string[] = []): NavGroup[] {
  if (role === 'admin') return ADMIN_NAV

  if (role === 'higher_official') {
    const protectedItems: NavItem[] = []
    if (protectedSections.includes('revenue_dashboard')) {
      protectedItems.push({ label: 'Revenue Analytics', to: '/protected/revenue', icon: BarChart3 })
    }
    if (protectedSections.includes('all_payments')) {
      protectedItems.push({ label: 'All Payments', to: '/protected/payments', icon: CreditCard })
    }
    if (protectedSections.includes('all_performance')) {
      protectedItems.push({ label: 'Team Performance', to: '/protected/performance', icon: TrendingUp })
    }
    if (protectedSections.includes('projects_overview')) {
      protectedItems.push({ label: 'Projects Overview', to: '/protected/projects', icon: FolderKanban })
    }
    if (protectedSections.includes('financial_reports')) {
      protectedItems.push({ label: 'Financial Reports', to: '/protected/reports', icon: FileText })
    }

    return [
      ...EMPLOYEE_NAV,
      ...(protectedItems.length > 0
        ? [{ title: 'Protected (PIN)', items: protectedItems }]
        : []),
    ]
  }

  return EMPLOYEE_NAV
}

export function Sidebar({ onSignOut }: { onSignOut: () => void }) {
  const { profile, role, protectedAccess } = useAuthStore()
  const { sidebarCollapsed, toggleSidebar } = useUIStore()
  const navGroups = getNavForRole(role, protectedAccess?.sections || [])

  return (
    <aside
      className={cn(
        'hidden md:flex flex-col border-r border-surface-border bg-white transition-all duration-200 dark:border-surface-dark-border dark:bg-surface-dark-secondary',
        sidebarCollapsed ? 'w-16' : 'w-60'
      )}
    >
      {/* Brand header */}
      <div className="flex h-14 items-center justify-between border-b border-surface-border px-3.5 dark:border-surface-dark-border">
        <div className="flex items-center gap-2.5 overflow-hidden">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-accent-600 text-white">
            <Gem className="h-4 w-4" />
          </div>
          {!sidebarCollapsed && (
            <span className="text-sm font-semibold tracking-tight text-content-primary dark:text-content-dark-primary">
              Dominova
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={toggleSidebar}
          className="rounded-md p-1 text-content-tertiary hover:bg-surface-tertiary hover:text-content-primary dark:text-content-dark-tertiary dark:hover:bg-surface-dark-tertiary"
          aria-label="Toggle sidebar"
        >
          {sidebarCollapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <ChevronLeft className="h-4 w-4" />
          )}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-2.5 py-3 space-y-5">
        {navGroups.map((group) => (
          <div key={group.title} className="space-y-1">
            {!sidebarCollapsed && (
              <p className="px-2.5 text-2xs font-semibold uppercase tracking-wider text-content-tertiary dark:text-content-dark-tertiary">
                {group.title}
              </p>
            )}
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    title={sidebarCollapsed ? item.label : undefined}
                    className={({ isActive }) =>
                      cn(
                        'flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-sm font-medium transition-colors',
                        isActive
                          ? 'bg-accent-50 text-accent-700 dark:bg-accent-950/50 dark:text-accent-300'
                          : 'text-content-secondary hover:bg-surface-secondary hover:text-content-primary dark:text-content-dark-secondary dark:hover:bg-surface-dark-tertiary dark:hover:text-content-dark-primary',
                        sidebarCollapsed && 'justify-center px-0'
                      )
                    }
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                  </NavLink>
                )
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* User footer */}
      <div className="border-t border-surface-border p-3 dark:border-surface-dark-border">
        <div className={cn('flex items-center gap-2.5', sidebarCollapsed && 'justify-center')}>
          <Avatar name={profile?.full_name || 'User'} src={profile?.avatar_url} size="sm" />
          {!sidebarCollapsed && (
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium text-content-primary dark:text-content-dark-primary">
                {profile?.full_name || 'User'}
              </p>
              <Badge variant="outline" size="sm" className="mt-0.5 text-2xs">
                {role ? ROLES[role] : 'User'}
              </Badge>
            </div>
          )}
          {!sidebarCollapsed && (
            <button
              type="button"
              onClick={onSignOut}
              title="Sign out"
              className="rounded-md p-1.5 text-content-tertiary hover:bg-surface-tertiary hover:text-danger-600 dark:text-content-dark-tertiary dark:hover:bg-surface-dark-tertiary"
            >
              <LogOut className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </aside>
  )
}
