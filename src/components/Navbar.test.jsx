import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'

const mockSignOut = vi.fn()
const mockUseAuth = vi.fn()

vi.mock('../contexts/AuthContext', () => ({
  useAuth: () => mockUseAuth(),
}))

vi.mock('../hooks/useDarkMode', () => ({
  default: () => [false, vi.fn()],
}))

const mockNavigate = vi.fn()
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom')
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  }
})

import Navbar from './Navbar'

function renderNavbar() {
  return render(
    <MemoryRouter>
      <Navbar />
    </MemoryRouter>,
  )
}

describe('Navbar', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('unauthenticated', () => {
    beforeEach(() => {
      mockUseAuth.mockReturnValue({
        user: null,
        profile: null,
        signOut: mockSignOut,
      })
    })

    it('renders the logo', () => {
      renderNavbar()
      expect(screen.getByText('GeoJobs')).toBeInTheDocument()
    })

    it('shows Sign in link', () => {
      renderNavbar()
      const signInLinks = screen.getAllByText('Sign in')
      expect(signInLinks.length).toBeGreaterThan(0)
    })

    it('shows Get Started link', () => {
      renderNavbar()
      expect(screen.getByText('Get Started')).toBeInTheDocument()
    })

    it('does not show authenticated-only links', () => {
      renderNavbar()
      expect(screen.queryByText('My Jobs')).not.toBeInTheDocument()
      expect(screen.queryByText('Find Jobs')).not.toBeInTheDocument()
      expect(screen.queryByText('Company')).not.toBeInTheDocument()
    })
  })

  describe('authenticated candidate', () => {
    beforeEach(() => {
      mockUseAuth.mockReturnValue({
        user: { id: 'u1', email: 'candidate@test.com' },
        profile: { role: 'candidate', full_name: 'Jane Candidate' },
        signOut: mockSignOut,
        isEmployer: false,
        isCandidate: true,
      })
    })

    it('shows candidate navigation links', () => {
      renderNavbar()
      expect(screen.getByText('Find Jobs')).toBeInTheDocument()
      expect(screen.getByText('Saved')).toBeInTheDocument()
      expect(screen.getByText('Dashboard')).toBeInTheDocument()
    })

    it('does not show employer links', () => {
      renderNavbar()
      expect(screen.queryByText('My Jobs')).not.toBeInTheDocument()
      expect(screen.queryByText('Company')).not.toBeInTheDocument()
    })

    it('displays the user name and role', () => {
      renderNavbar()
      expect(screen.getByText('Jane Candidate')).toBeInTheDocument()
      expect(screen.getByText('candidate')).toBeInTheDocument()
    })

    it('calls signOut and navigates to / when the sign out button is clicked', async () => {
      const user = userEvent.setup()
      renderNavbar()

      const signOutButton = screen.getByRole('button', { name: /sign out/i })
      await user.click(signOutButton)

      expect(mockSignOut).toHaveBeenCalledTimes(1)
      expect(mockNavigate).toHaveBeenCalledWith('/')
    })
  })

  describe('authenticated employer', () => {
    beforeEach(() => {
      mockUseAuth.mockReturnValue({
        user: { id: 'u2', email: 'employer@test.com' },
        profile: { role: 'employer', full_name: 'Boss Person' },
        signOut: mockSignOut,
        isEmployer: true,
        isCandidate: false,
      })
    })

    it('shows employer navigation links', () => {
      renderNavbar()
      expect(screen.getByText('My Jobs')).toBeInTheDocument()
      expect(screen.getByText('Company')).toBeInTheDocument()
    })

    it('does not show candidate links', () => {
      renderNavbar()
      expect(screen.queryByText('Find Jobs')).not.toBeInTheDocument()
      expect(screen.queryByText('Saved')).not.toBeInTheDocument()
    })

    it('displays the employer name and role', () => {
      renderNavbar()
      expect(screen.getByText('Boss Person')).toBeInTheDocument()
      expect(screen.getByText('employer')).toBeInTheDocument()
    })
  })
})
