import { useState, type FormEvent, type ReactNode } from 'react'
import { KeyRound, ShieldCheck } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuthStore } from '../../../stores/authStore'
import { authService } from '../services/authService'
import { Card } from '../../../components/ui/Card'
import { Input } from '../../../components/ui/Input'
import { Button } from '../../../components/ui/Button'

interface PinVerificationProps {
  section: string
  sectionLabel: string
  children: ReactNode
}

export function PinVerification({ section, sectionLabel, children }: PinVerificationProps) {
  const { role, protectedAccess, pinSession, setPinSession } = useAuthStore()
  const [pin, setPin] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Admins bypass PIN gate
  if (role === 'admin') {
    return <>{children}</>
  }

  const isSectionAuthorized = protectedAccess?.sections.includes(section)
  const isSessionValid =
    pinSession &&
    pinSession.expiresAt > Date.now() &&
    pinSession.sections.includes(section)

  if (!isSectionAuthorized) {
    return (
      <Card className="mx-auto max-w-md text-center py-8">
        <ShieldCheck className="mx-auto mb-3 h-8 w-8 text-content-tertiary" />
        <h3 className="text-sm font-semibold text-content-primary dark:text-content-dark-primary">
          Section Not Authorized
        </h3>
        <p className="mt-1 text-xs text-content-secondary dark:text-content-dark-secondary">
          Ask an Administrator to grant you access to {sectionLabel}.
        </p>
      </Card>
    )
  }

  if (isSessionValid) {
    return <>{children}</>
  }

  const handleVerify = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    if (pin.length < 4) {
      setError('Enter your 4–8 digit PIN.')
      return
    }
    setLoading(true)
    try {
      const res = await authService.verifyPin(pin, section)
      setPinSession({
        verifiedAt: res.verifiedAt,
        expiresAt: res.expiresAt,
        sections: res.sections,
      })
      toast.success('PIN verified')
      setPin('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid PIN')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className="mx-auto mt-8 max-w-sm">
      <div className="mb-4 flex flex-col items-center text-center">
        <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-accent-50 text-accent-600 dark:bg-accent-950/60 dark:text-accent-400">
          <KeyRound className="h-5 w-5" />
        </div>
        <h2 className="text-base font-semibold text-content-primary dark:text-content-dark-primary">
          PIN Verification Required
        </h2>
        <p className="mt-1 text-xs text-content-secondary dark:text-content-dark-secondary">
          Enter your Higher Official PIN to access <strong>{sectionLabel}</strong>.
        </p>
      </div>

      {error && (
        <div className="mb-3 rounded-md bg-danger-50 p-2.5 text-xs text-danger-700 dark:bg-red-950/40 dark:text-red-300">
          {error}
        </div>
      )}

      <form onSubmit={handleVerify} className="space-y-3">
        <Input
          label="Security PIN"
          type="password"
          inputMode="numeric"
          placeholder="••••••"
          value={pin}
          onChange={(e) => setPin(e.target.value)}
          required
        />
        <Button type="submit" fullWidth loading={loading}>
          Verify &amp; Unlock
        </Button>
      </form>
    </Card>
  )
}
