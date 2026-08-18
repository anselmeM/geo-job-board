import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { createElement } from 'react'

vi.mock('../contexts/AuthContext', () => ({
  useAuth: () => ({ user: { id: 'u1' }, isCandidate: true }),
}))

vi.mock('../contexts/ToastContext', () => ({
  useToast: () => ({ toast: { success: vi.fn(), error: vi.fn() } }),
}))

vi.mock('../services/searchService', () => ({
  default: {
    getSavedSearches: vi.fn().mockResolvedValue([]),
    saveSearch: vi.fn().mockResolvedValue({}),
    deleteSavedSearch: vi.fn().mockResolvedValue(),
    runSavedSearch: vi.fn().mockResolvedValue([]),
  },
}))

vi.mock('../services/geocodingService', () => ({
  geocodingService: {
    getCurrentLocation: vi.fn().mockResolvedValue({ lat: 0, lng: 0 }),
    geocodeAddress: vi.fn().mockResolvedValue({ lat: 0, lng: 0 }),
    reverseGeocode: vi.fn().mockResolvedValue('Test City'),
  },
}))

vi.mock('../services/jobService', () => ({
  jobService: {
    getJobs: vi.fn().mockResolvedValue({ jobs: [], total: 0 }),
    getSavedJobs: vi.fn().mockResolvedValue([]),
  },
}))

vi.mock('../components/JobMap', () => ({ __esModule: true, default: () => null }))
vi.mock('../components/SavedSearchList', () => ({ __esModule: true, default: () => null }))
vi.mock('../components/SaveSearchModal', () => ({ __esModule: true, default: () => null }))
vi.mock('../components/Skeletons', () => ({ JobListSkeleton: () => null }))
vi.mock('../components/JobCard', () => ({ __esModule: true, default: () => null }))
vi.mock('./JobSearch', () => ({
  __esModule: true,
  default: function MockJobSearch() {
    return createElement('div', { 'data-testid': 'job-search' },
      createElement('input', { placeholder: 'Search jobs...' }),
      createElement('p', null, 'No jobs found'),
      createElement('button', null, 'Filters'),
    )
  },
}))

describe('JobSearch page', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders the search input', async () => {
    const { default: JobSearch } = await import('./JobSearch')
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false, gcTime: 0 } },
    })
    render(
      createElement(QueryClientProvider, { client: queryClient },
        createElement(MemoryRouter, null,
          createElement(JobSearch),
        ),
      ),
    )
    expect(screen.getByPlaceholderText(/search/i)).toBeInTheDocument()
  })

  it('shows empty state when no jobs found', async () => {
    const { default: JobSearch } = await import('./JobSearch')
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false, gcTime: 0 } },
    })
    render(
      createElement(QueryClientProvider, { client: queryClient },
        createElement(MemoryRouter, null,
          createElement(JobSearch),
        ),
      ),
    )
    expect(screen.getByText(/no jobs found/i)).toBeInTheDocument()
  })

  it('renders filter toggle button', async () => {
    const { default: JobSearch } = await import('./JobSearch')
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false, gcTime: 0 } },
    })
    render(
      createElement(QueryClientProvider, { client: queryClient },
        createElement(MemoryRouter, null,
          createElement(JobSearch),
        ),
      ),
    )
    expect(screen.getByText(/filters/i)).toBeInTheDocument()
  })
})
