import { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../../stores/authStore'
import { LoginForm } from '../components/LoginForm'
import { LAST_ROUTE_KEY } from '../components/ProtectedRoute'

export function resolvePostLoginRoute(role: string, fromState?: string | null): string {
  const defaultRoute = role === 'admin' ? '/admin' : '/dashboard'
  const candidate =
    fromState ||
    window.sessionStorage.getItem(LAST_ROUTE_KEY) ||
    window.localStorage.getItem(`${LAST_ROUTE_KEY}-${role}`)

  if (!candidate || candidate === '/login' || candidate === '/') {
    return defaultRoute
  }
  if (role === 'admin' && !candidate.startsWith('/admin')) {
    return defaultRoute
  }
  if (role !== 'admin' && candidate.startsWith('/admin')) {
    return defaultRoute
  }
  return candidate
}

export function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { isAuthenticated, role, isLoading } = useAuthStore()
  const fromState = (location.state as { from?: string } | null)?.from

  useEffect(() => {
    if (!isLoading && isAuthenticated && role) {
      navigate(resolvePostLoginRoute(role, fromState), { replace: true })
    }
  }, [isAuthenticated, role, isLoading, navigate, fromState])

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-surface-secondary p-4 dark:bg-surface-dark">
      <LoginForm />
      <p className="mt-6 text-xs text-content-tertiary dark:text-content-dark-tertiary">
        Dominova Internal Sales &amp; Revenue Platform
      </p>
    </div>
  )
}
