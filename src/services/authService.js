import { supabase } from '../lib/supabase'
import { profileService } from './profileService'

/**
 * All `supabase.auth` calls live here — contexts/pages must not talk to
 * the auth client directly. Every method throws on failure so callers can
 * surface the error to the user.
 */
export const authService = {
  getSession() {
    return supabase.auth.getSession()
  },

  onAuthStateChange(callback) {
    return supabase.auth.onAuthStateChange(callback)
  },

  async signUp(email, password, role) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { role } },
    })

    if (error) throw error

    // Mirror the role into the profiles table (see createProfile for the
    // duplicate-key tolerance).
    if (data.user) {
      await profileService.createProfile({ id: data.user.id, email, role })
    }

    return data
  },

  async signIn(email, password) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw error
    return data
  },

  async signOut() {
    const { error } = await supabase.auth.signOut()
    if (error) throw error
  },

  async resetPassword(email) {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    })
    if (error) throw error
  },

  async updatePassword(password) {
    const { error } = await supabase.auth.updateUser({ password })
    if (error) throw error
  },
}

export default authService
