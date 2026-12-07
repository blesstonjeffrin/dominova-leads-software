import { create } from 'zustand'
import type { User } from '@supabase/supabase-js'
import type { Employee, Profile, ProtectedAccessPermission } from '../lib/types'

interface PinSession {
  verifiedAt: number
  expiresAt: number
  sections: string[]
}

interface AuthState {
  user: User | null
  profile: Profile | null
  employee: Employee | null
  protectedAccess: ProtectedAccessPermission | null
  pinSession: PinSession | null
  isLoading: boolean
  isAuthenticated: boolean
  role: Profile['role'] | null
  setUser: (user: User | null) => void
  setProfile: (profile: Profile | null) => void
  setEmployee: (employee: Employee | null) => void
  setProtectedAccess: (access: ProtectedAccessPermission | null) => void
  setPinSession: (session: PinSession | null) => void
  setLoading: (loading: boolean) => void
  logout: () => void
  initialize: (
    user: User,
    profile: Profile,
    employee: Employee | null,
    protectedAccess?: ProtectedAccessPermission | null
  ) => void
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  profile: null,
  employee: null,
  protectedAccess: null,
  pinSession: null,
  isLoading: true,
  isAuthenticated: false,
  role: null,
  setUser: (user) => set({ user, isAuthenticated: Boolean(user) }),
  setProfile: (profile) => set({ profile, role: profile?.role ?? null }),
  setEmployee: (employee) => set({ employee }),
  setProtectedAccess: (protectedAccess) => set({ protectedAccess }),
  setPinSession: (pinSession) => set({ pinSession }),
  setLoading: (isLoading) => set({ isLoading }),
  logout: () =>
    set({
      user: null,
      profile: null,
      employee: null,
      protectedAccess: null,
      pinSession: null,
      isAuthenticated: false,
      isLoading: false,
      role: null,
    }),
  initialize: (user, profile, employee, protectedAccess = null) =>
    set({
      user,
      profile,
      employee,
      protectedAccess,
      isAuthenticated: true,
      isLoading: false,
      role: profile.role,
    }),
}))
