import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { createElement } from 'react'
import { useJobs, useJob, jobKeys } from './useJobs'

const mockGetJobs = vi.fn()
const mockGetJobById = vi.fn()

vi.mock('../services/jobService', () => ({
  jobService: {
    getJobs: (...args) => mockGetJobs(...args),
    getJobById: (...args) => mockGetJobById(...args),
  },
}))

vi.mock('../contexts/AuthContext', () => ({
  useAuth: () => ({ user: { id: 'u1' } }),
}))

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return function Wrapper({ children }) {
    return createElement(QueryClientProvider, { client: queryClient }, children)
  }
}

describe('useJobs', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('calls jobService.getJobs with filters and page', async () => {
    mockGetJobs.mockResolvedValue({ jobs: [{ id: '1', title: 'GIS Dev' }], total: 1 })
    const { result } = renderHook(() => useJobs({ search: 'gis' }, 1), {
      wrapper: createWrapper(),
    })
    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(mockGetJobs).toHaveBeenCalledWith({ search: 'gis' }, { page: 1 })
    expect(result.current.data.jobs).toHaveLength(1)
  })

  it('returns loading state initially', () => {
    mockGetJobs.mockReturnValue(new Promise(() => {})) // never resolves
    const { result } = renderHook(() => useJobs(), { wrapper: createWrapper() })
    expect(result.current.isLoading).toBe(true)
  })
})

describe('useJob', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('fetches a single job by id', async () => {
    mockGetJobById.mockResolvedValue({ id: 'j1', title: 'Cartographer' })
    const { result } = renderHook(() => useJob('j1'), { wrapper: createWrapper() })
    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(result.current.data.title).toBe('Cartographer')
  })

  it('does not fetch when id is falsy', () => {
    const { result } = renderHook(() => useJob(null), { wrapper: createWrapper() })
    expect(result.current.fetchStatus).toBe('idle')
    expect(mockGetJobById).not.toHaveBeenCalled()
  })
})

describe('jobKeys', () => {
  it('generates correct query keys', () => {
    expect(jobKeys.all).toEqual(['jobs'])
    expect(jobKeys.list({ search: 'x' })).toEqual(['jobs', 'list', { search: 'x' }])
    expect(jobKeys.detail('abc')).toEqual(['jobs', 'detail', 'abc'])
  })
})
