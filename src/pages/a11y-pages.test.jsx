import { describe, it, expect, vi } from 'vitest'
import { render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { createElement } from 'react'
import { axe, toHaveNoViolations } from 'jest-axe'
import JobDetail from './JobDetail'
import Login from './Login'
import Register from './Register'
import ForgotPassword from './ForgotPassword'
import ResetPassword from './ResetPassword'
import MobileCandidate from './MobileCandidate'
import Dashboard from './Dashboard'
import CandidateDashboard from './CandidateDashboard'
import EmployerDashboard from './EmployerDashboard'
import JobAnalytics from './JobAnalytics'
import Profile from './Profile'
import CompanyProfile from './CompanyProfile'
import PrivacyPolicy from './PrivacyPolicy'
import TermsOfService from './TermsOfService'

expect.extend(toHaveNoViolations)

const JOB = {
  id: 'job-1',
  title: 'GIS Analyst',
  company_name: 'GeoCorp',
  description: 'Analyze spatial datasets and build maps for field teams.',
  created_at: '2026-11-01T00:00:00Z',
  job_type: 'hybrid',
  location_city: 'Denver',
  location_state: 'CO',
  location_country: 'USA',
  salary_min: 80000,
  salary_max: 120000,
  salary_currency: 'USD',
  application_deadline: '2026-12-31',
  is_active: true,
  employer_id: 'u1',
  companies: null,
}

const mockAuth = vi.fn()
const mockToast = vi.fn()

vi.mock('../contexts/AuthContext', () => ({
  useAuth: () => mockAuth(),
  AuthProvider: ({ children }) => children,
}))

vi.mock('../contexts/ToastContext', () => ({
  useToast: () => ({ toast: Object.assign(mockToast, { success: vi.fn(), error: vi.fn() }) }),
  ToastProvider: ({ children }) => children,
}))

vi.mock('../hooks/usePageMeta', () => ({ default: () => {} }))

vi.mock('../hooks/useJobs', () => ({
  useJobs: () => ({ data: { jobs: [JOB], total: 1 }, isLoading: false }),
  useJob: () => ({ data: JOB, isLoading: false, error: null }),
  useToggleFavorite: () => ({ mutateAsync: vi.fn() }),
  useSubmitApplication: () => ({ mutateAsync: vi.fn(), isPending: false }),
  useSavedJobs: () => ({ data: [JOB] }),
  useAppliedJobs: () => ({ data: [JOB] }),
  useEmployerJobs: () => ({ data: [JOB], isLoading: false }),
  useDeleteJob: () => ({ mutateAsync: vi.fn() }),
  useJobApplications: () => ({
    data: [
      {
        id: 'app-1',
        status: 'pending',
        applied_at: '2026-11-20T00:00:00Z',
        cover_letter: 'I would love to join GeoCorp.',
        profiles: { full_name: 'Jane Candidate', email: 'candidate@test.com' },
        resumes: { id: 'res-1', filename: 'jane-resume.pdf', storage_path: 'u1/jane-resume.pdf' },
      },
    ],
    isLoading: false,
  }),
  useUpdateApplicationStatus: () => ({ mutateAsync: vi.fn(), isPending: false }),
}))

vi.mock('../hooks/useResumes', () => ({
  useResumes: () => ({ data: [] }),
  useDeleteResume: () => ({ mutateAsync: vi.fn() }),
  useSetPrimaryResume: () => ({ mutateAsync: vi.fn() }),
}))

vi.mock('../hooks/useAnalytics', () => ({
  useJobAnalytics: () => ({
    data: {
      job: JOB,
      totalViews: 120,
      applicationCount: 8,
      conversionRate: 6.7,
      statusBreakdown: { pending: 3, viewed: 2, accepted: 1, rejected: 2 },
    },
    isLoading: false,
    error: null,
  }),
  useViewsTimeline: () => ({
    data: [
      { date: 'Dec 01', views: 4 },
      { date: 'Dec 02', views: 7 },
    ],
  }),
  useCandidateApplications: () => ({ data: [], isLoading: false }),
}))

vi.mock('../services/authService', () => ({
  authService: { updatePassword: vi.fn() },
}))

vi.mock('../hooks/useCompany', () => ({
  useCompany: () => ({ data: null, isLoading: false }),
}))

vi.mock('../services/jobService', () => ({
  jobService: {
    hasFavorited: vi.fn().mockResolvedValue(false),
    hasApplied: vi.fn().mockResolvedValue(false),
    incrementViewCount: vi.fn(),
  },
}))

vi.mock('../services/resumeService', () => ({
  default: { uploadResume: vi.fn() },
}))

vi.mock('../services/companyService', () => ({
  default: {
    createCompany: vi.fn(),
    updateCompany: vi.fn(),
    uploadLogo: vi.fn(),
  },
}))

function renderWithProviders(ui) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return render(
    createElement(
      QueryClientProvider,
      { client: queryClient },
      createElement(MemoryRouter, null, ui),
    ),
  )
}

function candidateAuth() {
  mockAuth.mockReturnValue({
    user: { id: 'u1', email: 'candidate@test.com' },
    profile: { role: 'candidate', full_name: 'Jane Candidate' },
    isCandidate: true,
    isEmployer: false,
    signIn: vi.fn(),
    signUp: vi.fn(),
    updateProfile: vi.fn(),
    signOut: vi.fn(),
  })
}

function employerAuth() {
  mockAuth.mockReturnValue({
    user: { id: 'u2', email: 'employer@test.com' },
    profile: { role: 'employer', full_name: 'Boss Person' },
    isCandidate: false,
    isEmployer: true,
    signIn: vi.fn(),
    signUp: vi.fn(),
    updateProfile: vi.fn(),
    signOut: vi.fn(),
  })
}

async function expectNoViolations(ui) {
  const { container } = renderWithProviders(ui)
  const results = await axe(container)
  expect(results).toHaveNoViolations()
}

describe('Accessibility of remaining pages', () => {
  it('Job detail has no a11y violations', async () => {
    candidateAuth()
    await expectNoViolations(<JobDetail />)
  })

  it('Login has no a11y violations', async () => {
    candidateAuth()
    await expectNoViolations(<Login />)
  })

  it('Register has no a11y violations', async () => {
    candidateAuth()
    await expectNoViolations(<Register />)
  })

  it('Forgot password has no a11y violations', async () => {
    candidateAuth()
    await expectNoViolations(<ForgotPassword />)
  })

  it('Reset password has no a11y violations', async () => {
    candidateAuth()
    await expectNoViolations(<ResetPassword />)
  })

  it('Mobile candidate app has no a11y violations', async () => {
    candidateAuth()
    await expectNoViolations(<MobileCandidate />)
  })

  it('Dashboard has no a11y violations', async () => {
    candidateAuth()
    await expectNoViolations(<Dashboard />)
  })

  it('Candidate dashboard has no a11y violations', async () => {
    candidateAuth()
    await expectNoViolations(<CandidateDashboard />)
  })

  it('Employer dashboard has no a11y violations', async () => {
    employerAuth()
    await expectNoViolations(<EmployerDashboard />)
  })

  it('Job analytics has no a11y violations', async () => {
    employerAuth()
    await expectNoViolations(<JobAnalytics />)
  })

  it('Profile has no a11y violations', async () => {
    candidateAuth()
    await expectNoViolations(<Profile />)
  })

  it('Company profile has no a11y violations', async () => {
    employerAuth()
    await expectNoViolations(<CompanyProfile />)
  })

  it('Privacy policy has no a11y violations', async () => {
    candidateAuth()
    await expectNoViolations(<PrivacyPolicy />)
  })

  it('Terms of service has no a11y violations', async () => {
    candidateAuth()
    await expectNoViolations(<TermsOfService />)
  })
})
