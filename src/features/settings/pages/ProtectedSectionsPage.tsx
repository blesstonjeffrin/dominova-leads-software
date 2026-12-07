import { ShieldCheck } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { PROTECTED_SECTIONS } from '../../../lib/constants'
import { PageHeader } from '../../../components/layout/PageHeader'
import { Card } from '../../../components/ui/Card'
import { Button } from '../../../components/ui/Button'

export function ProtectedSectionsPage() {
  const navigate = useNavigate()

  return (
    <div className="space-y-6">
      <PageHeader
        title="Protected Higher-Official Layers"
        description="Designated sensitive layers guarded by role permissions and server-side PIN verification."
        actions={
          <Button size="sm" onClick={() => navigate('/admin/settings')}>
            Configure Official PINs
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {PROTECTED_SECTIONS.map((sec) => (
          <Card key={sec.value}>
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-md bg-accent-50 text-accent-600 dark:bg-accent-950/60 dark:text-accent-400">
                <ShieldCheck className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm font-semibold">{sec.label}</h3>
                <p className="font-mono text-2xs text-content-secondary">{sec.value}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
