import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { createElement } from 'react'
import { axe, toHaveNoViolations } from 'jest-axe'

expect.extend(toHaveNoViolations)

// Real JobSearch with its dependencies mocked — checks the actual filter
// labels/aria attributes that screen readers depend on.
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

describe('JobSearch accessibility', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('filter panel has no a11y violations (labels associated with controls)', async () => {
    const { default: JobSearch } = await import('./JobSearch')
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false, gcTime: 0 } },
    })
    const { container } = render(
      createElement(
        QueryClientProvider,
        { client: queryClient },
        createElement(MemoryRouter, null, createElement(JobSearch)),
      ),
    )

    // Open the filters panel so every label/control is in the DOM.
    const filtersButton = [...container.querySelectorAll('button')].find((b) =>
      b.textContent.includes('Filters'),
    )
    fireEvent.click(filtersButton)
    await waitFor(() => {
      expect(container.querySelector('#filter-job-type')).toBeInTheDocument()
    })

    const results = await axe(container)
    expect(results).toHaveNoViolations()
  })
})
