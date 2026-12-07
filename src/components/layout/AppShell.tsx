import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { TopBar } from './TopBar'
import { MobileNav } from './MobileNav'
import { authService } from '../../features/auth/services/authService'
import { useAuthStore } from '../../stores/authStore'

export function AppShell({ children }: { children: ReactNode }) {
  const navigate = useNavigate()
  const logoutStore = useAuthStore((s) => s.logout)

  const handleSignOut = async () => {
    await authService.signOut()
    logoutStore()
    navigate('/login')
  }

  return (
    <div className="flex min-h-screen bg-surface-secondary dark:bg-surface-dark">
      <Sidebar onSignOut={handleSignOut} />
      <MobileNav onSignOut={handleSignOut} />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar onSignOut={handleSignOut} />
        <main className="flex-1 p-4 md:p-6 lg:p-8 max-w-[1600px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  )
}
