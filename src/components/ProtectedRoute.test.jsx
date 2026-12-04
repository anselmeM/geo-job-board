import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'

const mockUseAuth = vi.fn()

vi.mock('../contexts/AuthContext', () => ({
  useAuth: () => mockUseAuth(),
}))

import ProtectedRoute from './ProtectedRoute'

function renderProtected(props, { initialPath = '/protected' } = {}) {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <Routes>
        <Route path="/login" element={<div>Login Page</div>} />
        <Route path="/dashboard" element={<div>Dashboard Page</div>} />
        <Route
          path="/protected"
          element={
            <ProtectedRoute {...props}>
              <div>Protected Content</div>
            </ProtectedRoute>
          }
        />
      </Routes>
    </MemoryRouter>,
  )
}

describe('ProtectedRoute', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('shows loading spinner while auth is loading', () => {
    mockUseAuth.mockReturnValue({ user: null, profile: null, loading: true })
    const { container } = renderProtected()
    expect(container.querySelector('.animate-spin')).toBeInTheDocument()
    expect(screen.queryByText('Protected Content')).not.toBeInTheDocument()
  })

  it('redirects to /login when user is not authenticated', () => {
    mockUseAuth.mockReturnValue({ user: null, profile: null, loading: false })
    renderProtected()
    expect(screen.getByText('Login Page')).toBeInTheDocument()
    expect(screen.queryByText('Protected Content')).not.toBeInTheDocument()
  })

  it('renders children when user is authenticated', () => {
    mockUseAuth.mockReturnValue({
      user: { id: 'u1', email: 'a@b.com' },
      profile: { role: 'candidate' },
      loading: false,
    })
    renderProtected()
    expect(screen.getByText('Protected Content')).toBeInTheDocument()
  })

  it('redirects to /dashboard when employer is required but user is candidate', () => {
    mockUseAuth.mockReturnValue({
      user: { id: 'u1' },
      profile: { role: 'candidate' },
      loading: false,
    })
    renderProtected({ requireEmployer: true })
    expect(screen.getByText('Dashboard Page')).toBeInTheDocument()
  })

  it('renders children when employer requirement is met', () => {
    mockUseAuth.mockReturnValue({
      user: { id: 'u1' },
      profile: { role: 'employer' },
      loading: false,
    })
    renderProtected({ requireEmployer: true })
    expect(screen.getByText('Protected Content')).toBeInTheDocument()
  })

  it('redirects to /dashboard when candidate is required but user is employer', () => {
    mockUseAuth.mockReturnValue({
      user: { id: 'u1' },
      profile: { role: 'employer' },
      loading: false,
    })
    renderProtected({ requireCandidate: true })
    expect(screen.getByText('Dashboard Page')).toBeInTheDocument()
  })

  it('renders children when candidate requirement is met', () => {
    mockUseAuth.mockReturnValue({
      user: { id: 'u1' },
      profile: { role: 'candidate' },
      loading: false,
    })
    renderProtected({ requireCandidate: true })
    expect(screen.getByText('Protected Content')).toBeInTheDocument()
  })
})
