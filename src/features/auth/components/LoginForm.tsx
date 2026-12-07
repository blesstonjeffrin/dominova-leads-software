import { useState, type FormEvent } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Gem, Lock, User } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '../hooks/useAuth'
import { resolvePostLoginRoute } from '../pages/LoginPage'
import { isSupabaseConfigured } from '../../../lib/supabase'
import { Input } from '../../../components/ui/Input'
import { Button } from '../../../components/ui/Button'

export function LoginForm() {
  const navigate = useNavigate()
  const location = useLocation()
  const fromState = (location.state as { from?: string } | null)?.from
  const { login } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    if (!email.trim() || !password) {
      setError('Please enter both email and password.')
      return
    }
    setLoading(true)
    try {
      const profile = await login(email.trim(), password)
      toast.success(`Welcome back, ${profile.full_name}`)
      navigate(resolvePostLoginRoute(profile.role, fromState), { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid login credentials')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="w-full max-w-sm rounded-xl border border-surface-border bg-white p-7 shadow-lg dark:border-surface-dark-border dark:bg-surface-dark-secondary">
      <div className="mb-6 flex flex-col items-center text-center">
        <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-accent-600 text-white shadow-sm">
          <Gem className="h-5 w-5" />
        </div>
        <h1 className="text-lg font-semibold tracking-tight text-content-primary dark:text-content-dark-primary">
          Dominova
        </h1>
        <p className="mt-1 text-xs text-content-secondary dark:text-content-dark-secondary">
          Sign in to your Sales &amp; Lead workspace
        </p>
      </div>

      {!isSupabaseConfigured && (
        <div className="mb-4 rounded-md border border-warning-500/40 bg-warning-50 p-3 text-xs text-warning-700 dark:bg-amber-950/30 dark:text-amber-300">
          Supabase environment variables are not set yet. Configure <code>VITE_SUPABASE_URL</code> and{' '}
          <code>VITE_SUPABASE_ANON_KEY</code> in <code>.env.local</code>.
        </div>
      )}

      {error && (
        <div className="mb-4 rounded-md border border-danger-500/30 bg-danger-50 p-3 text-xs text-danger-700 dark:bg-red-950/30 dark:text-red-300">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          name="username"
          label="Username"
          type="text"
          placeholder="Enter username"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          icon={<User className="h-4 w-4" />}
          autoComplete="username"
          required
        />

        <Input
          name="password"
          label="Password"
          type={showPassword ? 'text' : 'password'}
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          icon={<Lock className="h-4 w-4" />}
          rightElement={
            <button
              type="button"
              onClick={() => setShowPassword((s) => !s)}
              className="text-content-tertiary hover:text-content-primary dark:text-content-dark-tertiary"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          }
          autoComplete="current-password"
          required
        />

        <Button type="submit" fullWidth loading={loading} size="lg">
          Sign in
        </Button>
      </form>
    </div>
  )
}
