import { useEffect, type ReactNode } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { ShieldAlert } from 'lucide-react'
import { useAuthStore } from '../../../stores/authStore'
import type { UserRole } from '../../../lib/constants'
import { AppShell } from '../../../components/layout/AppShell'
import { Button } from '../../../components/ui/Button'

interface ProtectedRouteProps {
  allowedRoles: UserRole[]
  children: ReactNode
}

export const LAST_ROUTE_KEY = 'dominova-last-route'

export function ProtectedRoute({ allowedRoles, children }: ProtectedRouteProps) {
  const navigate = useNavigate()
  const location = useLocation()
  const { isLoading, isAuthenticated, role } = useAuthStore()

  useEffect(() => {
    if (isAuthenticated && role && allowedRoles.includes(role)) {
      const fullPath = `${location.pathname}${location.search}`
      if (fullPath && fullPath !== '/login') {
        try {
          window.sessionStorage.setItem(LAST_ROUTE_KEY, fullPath)
          window.localStorage.setItem(`${LAST_ROUTE_KEY}-${role}`, fullPath)
        } catch {
          // ignore storage quota errors
        }
      }
    }
  }, [isAuthenticated, role, allowedRoles, location.pathname, location.search])

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface-secondary dark:bg-surface-dark">
        <div className="space-y-3 text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-accent-600 border-t-transparent" />
          <p className="text-xs text-content-secondary dark:text-content-dark-secondary">
            Verifying session...
          </p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated || !role) {
    const returnTo = `${location.pathname}${location.search}`
    return <Navigate to="/login" state={{ from: returnTo }} replace />
  }

  if (!allowedRoles.includes(role)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface-secondary p-4 dark:bg-surface-dark">
        <div className="max-w-sm rounded-lg border border-surface-border bg-white p-6 text-center shadow-sm dark:border-surface-dark-border dark:bg-surface-dark-secondary">
          <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-danger-50 text-danger-600 dark:bg-red-950/40 dark:text-red-400">
            <ShieldAlert className="h-5 w-5" />
          </div>
          <h2 className="text-base font-semibold text-content-primary dark:text-content-dark-primary">
            Access Restricted
          </h2>
          <p className="mt-1 text-xs text-content-secondary dark:text-content-dark-secondary">
            You do not have permission to view this section.
          </p>
          <Button
            size="sm"
            className="mt-4"
            onClick={() => navigate(role === 'admin' ? '/admin' : '/dashboard')}
          >
            Go to my workspace
          </Button>
        </div>
      </div>
    )
  }

  return <AppShell>{children}</AppShell>
}
