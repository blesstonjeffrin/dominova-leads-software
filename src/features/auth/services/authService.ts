import { supabase } from '../../../lib/supabase'
import type { Employee, Profile, ProtectedAccessPermission } from '../../../lib/types'

export const authService = {
  async signIn(identifier: string, password: string) {
    let email = identifier.trim()
    if (!email.includes('@')) {
      const { data: resolved, error: rpcErr } = await supabase.rpc('resolve_login_email', {
        p_identifier: email,
      })
      if (rpcErr || !resolved) {
        throw new Error('Invalid username or password')
      }
      email = String(resolved)
    }

    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw error
    return data
  },

  async signOut() {
    const { error } = await supabase.auth.signOut()
    if (error) throw error
  },

  async getSession() {
    const { data, error } = await supabase.auth.getSession()
    if (error) throw error
    return data.session
  },

  async updatePassword(newPassword: string) {
    const { error } = await supabase.auth.updateUser({ password: newPassword })
    if (error) throw error
  },

  async fetchProfile(userId: string): Promise<Profile | null> {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single()
    if (error) return null
    return data as Profile
  },

  async fetchEmployee(profileId: string): Promise<Employee | null> {
    const { data, error } = await supabase
      .from('employees')
      .select('*')
      .eq('profile_id', profileId)
      .maybeSingle()
    if (error) return null
    return data as Employee | null
  },

  async fetchProtectedAccess(profileId: string): Promise<ProtectedAccessPermission | null> {
    const { data, error } = await supabase
      .from('protected_access_permissions')
      .select('id, profile_id, sections, is_active, last_verified_at, failed_attempts, locked_until, created_at, updated_at')
      .eq('profile_id', profileId)
      .eq('is_active', true)
      .maybeSingle()
    if (error) return null
    return data as ProtectedAccessPermission | null
  },

  async verifyPin(pin: string, section?: string) {
    const { data, error } = await supabase.functions.invoke('verify-pin', {
      body: { pin, section },
    })
    if (error) throw new Error(error.message || 'PIN verification failed')
    if (data?.error) throw new Error(data.error)
    return data as {
      verified: boolean
      sections: string[]
      verifiedAt: number
      expiresAt: number
    }
  },
}
