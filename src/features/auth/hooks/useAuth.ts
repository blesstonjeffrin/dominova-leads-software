import { useCallback, useEffect } from 'react'
import { supabase } from '../../../lib/supabase'
import { useAuthStore } from '../../../stores/authStore'
import { authService } from '../services/authService'

export function useAuthInitializer() {
  const { initialize, setLoading, logout } = useAuthStore()

  const loadUserContext = useCallback(
    async (userId: string, userObj: Parameters<typeof initialize>[0]) => {
      try {
        const profile = await authService.fetchProfile(userId)
        if (!profile || !profile.is_active) {
          await authService.signOut()
          logout()
          return
        }
        const [employee, protectedAccess] = await Promise.all([
          authService.fetchEmployee(userId),
          profile.role === 'higher_official'
            ? authService.fetchProtectedAccess(userId)
            : Promise.resolve(null),
        ])
        initialize(userObj, profile, employee, protectedAccess)
      } catch {
        setLoading(false)
      }
    },
    [initialize, logout, setLoading]
  )

  useEffect(() => {
    let mounted = true

    authService.getSession().then((session) => {
      if (!mounted) return
      if (session?.user) {
        loadUserContext(session.user.id, session.user)
      } else {
        setLoading(false)
      }
    })

    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (!mounted) return
      if (session?.user) {
        const current = useAuthStore.getState()
        if (
          (event === 'TOKEN_REFRESHED' || event === 'SIGNED_IN') &&
          current.isAuthenticated &&
          current.user?.id === session.user.id &&
          current.profile
        ) {
          current.setUser(session.user)
          return
        }
        loadUserContext(session.user.id, session.user)
      } else if (event === 'SIGNED_OUT') {
        logout()
      }
    })

    return () => {
      mounted = false
      listener.subscription.unsubscribe()
    }
  }, [loadUserContext, logout, setLoading])
}

export function useAuth() {
  const state = useAuthStore()

  const login = async (email: string, password: string) => {
    const data = await authService.signIn(email, password)
    if (!data.user) throw new Error('Authentication failed')
    const profile = await authService.fetchProfile(data.user.id)
    if (!profile) throw new Error('User profile not found')
    if (!profile.is_active) {
      await authService.signOut()
      throw new Error('Your account has been deactivated. Contact Admin.')
    }
    const [employee, protectedAccess] = await Promise.all([
      authService.fetchEmployee(data.user.id),
      profile.role === 'higher_official'
        ? authService.fetchProtectedAccess(data.user.id)
        : Promise.resolve(null),
    ])
    state.initialize(data.user, profile, employee, protectedAccess)
    return profile
  }

  const logout = async () => {
    await authService.signOut()
    state.logout()
  }

  const updatePassword = async (newPassword: string) => {
    await authService.updatePassword(newPassword)
  }

  return {
    ...state,
    login,
    logout,
    updatePassword,
  }
}
