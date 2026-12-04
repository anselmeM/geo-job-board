import { supabase } from '../lib/supabase'

/**
 * All `profiles` table access lives here — contexts/pages must not touch
 * the table directly.
 */
export const profileService = {
  async getProfile(userId) {
    const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).single()

    if (error) throw error
    return data
  },

  /**
   * Create a profile row for a freshly signed-up user.
   *
   * A `handle_new_user` trigger may already have created this row, so a
   * duplicate-key error (23505) is expected and safe to ignore. Anything
   * else is a real failure the caller needs to know about.
   */
  async createProfile({ id, email, role }) {
    const { error } = await supabase.from('profiles').insert({ id, email, role })
    if (error && error.code !== '23505') throw error
    return true
  },

  async updateProfile(userId, updates) {
    const { data, error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', userId)
      .select()
      .single()

    if (error) throw error
    return data
  },
}

export default profileService
