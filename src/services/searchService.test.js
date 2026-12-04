import { describe, it, expect, vi, beforeEach } from 'vitest'
import { searchService } from '../services/searchService'

const mockSupabase = vi.hoisted(() => ({
  from: vi.fn(),
  rpc: vi.fn(),
}))

vi.mock('../lib/supabase', () => ({ supabase: mockSupabase }))

describe('searchService', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('searchJobs', () => {
    it('should return jobs without search query', async () => {
      const mockJobs = [{ id: '1', title: 'Developer', company_name: 'Tech Corp' }]

      mockSupabase.from.mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            or: vi.fn().mockReturnValue({
              order: vi.fn().mockResolvedValue({ data: mockJobs, error: null }),
            }),
          }),
        }),
      })

      const result = await searchService.searchJobs('')
      expect(result).toEqual(mockJobs)
    })

    it('should filter by job type', async () => {
      const mockJobs = [
        { id: '2', title: 'Designer', company_name: 'Design Co', job_type: 'full-time' },
      ]

      mockSupabase.from.mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            eq: vi.fn().mockReturnValue({
              or: vi.fn().mockReturnValue({
                order: vi.fn().mockResolvedValue({ data: mockJobs, error: null }),
              }),
            }),
          }),
        }),
      })

      const result = await searchService.searchJobs('', { jobType: 'full-time' })
      expect(result).toEqual(mockJobs)
    })

    it('should calculate relevance score when query provided', async () => {
      const mockJobs = [
        {
          id: '1',
          title: 'React Developer',
          company_name: 'Tech Corp',
          description: 'Build React apps',
        },
      ]

      mockSupabase.from.mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            or: vi.fn().mockReturnValue({
              or: vi.fn().mockReturnValue({
                order: vi.fn().mockResolvedValue({ data: mockJobs, error: null }),
              }),
            }),
          }),
        }),
      })

      const result = await searchService.searchJobs('React')
      expect(result[0].searchScore).toBeDefined()
    })
  })

  describe('getSuggestions', () => {
    it('should return empty array for short queries', async () => {
      const result = await searchService.getSuggestions('a')
      expect(result).toEqual([])
    })

    it('should return suggestions for valid partial query', async () => {
      const mockTitles = [{ title: 'React Developer' }]
      const mockCompanies = [{ company_name: 'React Inc' }]

      mockSupabase.from
        .mockReturnValueOnce({
          select: vi.fn().mockReturnValue({
            eq: vi.fn().mockReturnValue({
              ilike: vi.fn().mockReturnValue({
                limit: vi.fn().mockResolvedValue({ data: mockTitles, error: null }),
              }),
            }),
          }),
        })
        .mockReturnValueOnce({
          select: vi.fn().mockReturnValue({
            eq: vi.fn().mockReturnValue({
              ilike: vi.fn().mockReturnValue({
                limit: vi.fn().mockResolvedValue({ data: mockCompanies, error: null }),
              }),
            }),
          }),
        })
        .mockReturnValueOnce({
          select: vi.fn().mockReturnValue({
            eq: vi.fn().mockReturnValue({
              ilike: vi.fn().mockReturnValue({
                limit: vi.fn().mockResolvedValue({ data: [], error: null }),
              }),
            }),
          }),
        })

      const result = await searchService.getSuggestions('React')
      expect(result).toContain('React Developer')
      expect(result).toContain('React Inc')
    })
  })

  describe('getSavedSearches', () => {
    it('should return saved searches for candidate', async () => {
      const mockSearches = [{ id: '1', name: 'Tech Jobs', search_query: { query: 'developer' } }]

      mockSupabase.from.mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            order: vi.fn().mockResolvedValue({ data: mockSearches, error: null }),
          }),
        }),
      })

      const result = await searchService.getSavedSearches('candidate-1')
      expect(result).toEqual(mockSearches)
    })
  })

  describe('saveSearch', () => {
    it('should save search with name and query', async () => {
      const mockSearch = {
        id: '1',
        name: 'My Search',
        candidate_id: 'candidate-1',
        search_query: { query: 'developer' },
      }

      mockSupabase.from.mockReturnValue({
        insert: vi.fn().mockReturnValue({
          select: vi.fn().mockReturnValue({
            single: vi.fn().mockResolvedValue({ data: mockSearch, error: null }),
          }),
        }),
      })

      const result = await searchService.saveSearch('candidate-1', 'My Search', {
        query: 'developer',
      })
      expect(result).toEqual(mockSearch)
    })
  })

  describe('deleteSavedSearch', () => {
    it('should delete saved search', async () => {
      mockSupabase.from.mockReturnValue({
        delete: vi.fn().mockReturnValue({
          eq: vi.fn().mockResolvedValue({ error: null }),
        }),
      })

      await expect(searchService.deleteSavedSearch('1')).resolves.toBeUndefined()
    })
  })

  describe('advancedSearch', () => {
    it('should use RPC when available and normalize searchScore', async () => {
      const mockResults = [{ id: '1', title: 'Advanced Job', rank: 0.85 }]

      mockSupabase.rpc.mockResolvedValue({ data: mockResults, error: null })

      const result = await searchService.advancedSearch('developer')
      expect(result).toEqual([{ id: '1', title: 'Advanced Job', rank: 0.85, searchScore: 0.85 }])
    })

    it('should default searchScore to 0 when rank is missing', async () => {
      mockSupabase.rpc.mockResolvedValue({
        data: [{ id: '1', title: 'No Rank' }],
        error: null,
      })

      const result = await searchService.advancedSearch('developer')
      expect(result[0].searchScore).toBe(0)
    })

    it('should fall back to basic search on RPC error', async () => {
      mockSupabase.rpc.mockRejectedValue(new Error('RPC not available'))

      mockSupabase.from.mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            or: vi.fn().mockReturnValue({
              or: vi.fn().mockReturnValue({
                order: vi.fn().mockResolvedValue({
                  data: [{ id: '1', title: 'Basic Job' }],
                  error: null,
                }),
              }),
            }),
          }),
        }),
      })

      const result = await searchService.advancedSearch('developer')
      expect(result).toEqual([{ id: '1', title: 'Basic Job', searchScore: 0 }])
    })
  })
})
