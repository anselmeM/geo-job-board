import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, act, waitFor } from '@testing-library/react'

const mockSupabase = vi.hoisted(() => ({
  auth: {
    getSession: vi.fn(),
    onAuthStateChange: vi.fn(),
    signInWithPassword: vi.fn(),
    signUp: vi.fn(),
    signOut: vi.fn(),
    resetPasswordForEmail: vi.fn(),
  },
  from: vi.fn(),
}))

vi.mock('../lib/supabase', () => ({ supabase: mockSupabase }))

import { AuthProvider, useAuth } from './AuthContext'

function wrapper({ children }) {
  return <AuthProvider>{children}</AuthProvider>
}

describe('AuthContext', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockSupabase.auth.onAuthStateChange.mockReturnValue({
      data: { subscription: { unsubscribe: vi.fn() } },
    })
  })

  describe('initialization', () => {
    it('starts with loading=true and fetches the session', async () => {
      mockSupabase.auth.getSession.mockResolvedValue({ data: { session: null } })

      const { result } = renderHook(() => useAuth(), { wrapper })

      expect(result.current.loading).toBe(true)
      expect(mockSupabase.auth.getSession).toHaveBeenCalledTimes(1)

      await waitFor(() => {
        expect(result.current.loading).toBe(false)
      })
      expect(result.current.user).toBeNull()
      expect(result.current.profile).toBeNull()
    })

    it('loads profile when session exists on init', async () => {
      mockSupabase.auth.getSession.mockResolvedValue({
        data: { session: { user: { id: 'u1', email: 'a@b.com' } } },
      })
      mockSupabase.from.mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            single: vi.fn().mockResolvedValue({
              data: { id: 'u1', role: 'employer', full_name: 'Test' },
              error: null,
            }),
          }),
        }),
      })

      const { result } = renderHook(() => useAuth(), { wrapper })

      await waitFor(() => {
        expect(result.current.loading).toBe(false)
      })
      expect(result.current.user).toEqual({ id: 'u1', email: 'a@b.com' })
      expect(result.current.profile).toEqual({ id: 'u1', role: 'employer', full_name: 'Test' })
      expect(result.current.isEmployer).toBe(true)
      expect(result.current.isCandidate).toBe(false)
    })

    it('handles profile fetch errors gracefully', async () => {
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
      mockSupabase.auth.getSession.mockResolvedValue({
        data: { session: { user: { id: 'u1' } } },
      })
      mockSupabase.from.mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            single: vi.fn().mockResolvedValue({
              data: null,
              error: new Error('fetch failed'),
            }),
          }),
        }),
      })

      const { result } = renderHook(() => useAuth(), { wrapper })

      await waitFor(() => {
        expect(result.current.loading).toBe(false)
      })
      expect(result.current.user).toEqual({ id: 'u1' })
      expect(result.current.profile).toBeNull()
      expect(consoleSpy).toHaveBeenCalled()
      consoleSpy.mockRestore()
    })
  })

  describe('signIn', () => {
    it('calls supabase signInWithPassword and returns the result', async () => {
      mockSupabase.auth.getSession.mockResolvedValue({ data: { session: null } })
      mockSupabase.auth.signInWithPassword.mockResolvedValue({
        data: { user: { id: 'u1' } },
        error: null,
      })

      const { result } = renderHook(() => useAuth(), { wrapper })
      await waitFor(() => expect(result.current.loading).toBe(false))

      let returned
      await act(async () => {
        returned = await result.current.signIn('a@b.com', 'pw')
      })

      expect(mockSupabase.auth.signInWithPassword).toHaveBeenCalledWith({
        email: 'a@b.com',
        password: 'pw',
      })
      expect(returned.user).toEqual({ id: 'u1' })
    })

    it('throws when supabase returns an error', async () => {
      mockSupabase.auth.getSession.mockResolvedValue({ data: { session: null } })
      mockSupabase.auth.signInWithPassword.mockResolvedValue({
        data: null,
        error: new Error('bad creds'),
      })

      const { result } = renderHook(() => useAuth(), { wrapper })
      await waitFor(() => expect(result.current.loading).toBe(false))

      await expect(
        act(async () => {
          await result.current.signIn('a@b.com', 'wrong')
        }),
      ).rejects.toThrow('bad creds')
    })
  })

  describe('signOut', () => {
    it('calls supabase signOut and clears local state', async () => {
      mockSupabase.auth.getSession.mockResolvedValue({
        data: { session: { user: { id: 'u1' } } },
      })
      mockSupabase.from.mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            single: vi.fn().mockResolvedValue({
              data: { id: 'u1', role: 'candidate' },
              error: null,
            }),
          }),
        }),
      })
      mockSupabase.auth.signOut.mockResolvedValue({ error: null })

      const { result } = renderHook(() => useAuth(), { wrapper })
      await waitFor(() => expect(result.current.user).not.toBeNull())

      await act(async () => {
        await result.current.signOut()
      })

      expect(mockSupabase.auth.signOut).toHaveBeenCalledTimes(1)
      expect(result.current.user).toBeNull()
      expect(result.current.profile).toBeNull()
      expect(result.current.session).toBeNull()
    })
  })

  describe('resetPassword', () => {
    it('calls resetPasswordForEmail with the correct redirect URL', async () => {
      mockSupabase.auth.getSession.mockResolvedValue({ data: { session: null } })
      mockSupabase.auth.resetPasswordForEmail.mockResolvedValue({ error: null })

      const { result } = renderHook(() => useAuth(), { wrapper })
      await waitFor(() => expect(result.current.loading).toBe(false))

      await act(async () => {
        await result.current.resetPassword('a@b.com')
      })

      expect(mockSupabase.auth.resetPasswordForEmail).toHaveBeenCalledWith(
        'a@b.com',
        expect.objectContaining({
          redirectTo: expect.stringContaining('/reset-password'),
        }),
      )
    })
  })

  describe('updateProfile', () => {
    it('updates the profile in DB and local state', async () => {
      mockSupabase.auth.getSession.mockResolvedValue({
        data: { session: { user: { id: 'u1' } } },
      })
      mockSupabase.from
        .mockReturnValueOnce({
          select: vi.fn().mockReturnValue({
            eq: vi.fn().mockReturnValue({
              single: vi.fn().mockResolvedValue({
                data: { id: 'u1', role: 'candidate', full_name: 'Old' },
                error: null,
              }),
            }),
          }),
        })
        .mockReturnValueOnce({
          update: vi.fn().mockReturnValue({
            eq: vi.fn().mockReturnValue({
              select: vi.fn().mockReturnValue({
                single: vi.fn().mockResolvedValue({
                  data: { id: 'u1', role: 'candidate', full_name: 'New' },
                  error: null,
                }),
              }),
            }),
          }),
        })

      const { result } = renderHook(() => useAuth(), { wrapper })
      await waitFor(() => expect(result.current.profile?.full_name).toBe('Old'))

      await act(async () => {
        await result.current.updateProfile({ full_name: 'New' })
      })

      expect(result.current.profile?.full_name).toBe('New')
    })
  })

  describe('cleanup', () => {
    it('unsubscribes from auth state changes on unmount', () => {
      const unsubscribe = vi.fn()
      mockSupabase.auth.getSession.mockResolvedValue({ data: { session: null } })
      mockSupabase.auth.onAuthStateChange.mockReturnValue({
        data: { subscription: { unsubscribe } },
      })

      const { unmount } = renderHook(() => useAuth(), { wrapper })
      unmount()

      expect(unsubscribe).toHaveBeenCalledTimes(1)
    })
  })
})
