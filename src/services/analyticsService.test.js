import { describe, it, expect, vi } from 'vitest'
import { analyticsService } from './analyticsService'

const mockSupabase = vi.hoisted(() => ({
  from: vi.fn(),
}))

vi.mock('../lib/supabase', () => ({ supabase: mockSupabase }))

function chain(methods, result) {
  let current = result
  for (let i = methods.length - 1; i >= 0; i--) {
    const wrapper = {}
    wrapper[methods[i]] = vi.fn().mockReturnValue(current)
    current = wrapper
  }
  return current
}

describe('analyticsService', () => {
  describe('getJobAnalytics', () => {
    it('fetches job details, application count, and status breakdown', async () => {
      mockSupabase.from
        .mockReturnValueOnce(
          chain(['select', 'eq', 'single'], {
            data: { id: 'job-1', title: 'Dev', view_count: 100 },
            error: null,
          }),
        )
        .mockReturnValueOnce(chain(['select', 'eq'], { count: 25, error: null }))
        .mockReturnValueOnce(
          chain(['select', 'eq'], {
            data: [
              { status: 'pending' },
              { status: 'pending' },
              { status: 'viewed' },
              { status: 'accepted' },
              { status: 'rejected' },
            ],
            error: null,
          }),
        )

      const r = await analyticsService.getJobAnalytics('job-1')
      expect(r.totalViews).toBe(100)
      expect(r.applicationCount).toBe(25)
      expect(r.conversionRate).toBe(25)
      expect(r.statusBreakdown.pending).toBe(2)
    })

    it('handles zero views', async () => {
      mockSupabase.from
        .mockReturnValueOnce(
          chain(['select', 'eq', 'single'], { data: { id: 'j1', view_count: 0 }, error: null }),
        )
        .mockReturnValueOnce(chain(['select', 'eq'], { count: 0, error: null }))
        .mockReturnValueOnce(chain(['select', 'eq'], { data: [], error: null }))
      const r = await analyticsService.getJobAnalytics('job-1')
      expect(r.conversionRate).toBe(0)
    })

    it('throws when job fetch fails', async () => {
      mockSupabase.from.mockReturnValue(
        chain(['select', 'eq', 'single'], { data: null, error: new Error('fail') }),
      )
      await expect(analyticsService.getJobAnalytics('bad')).rejects.toThrow()
    })
  })

  describe('getEmployerAnalytics', () => {
    it('returns summary stats', async () => {
      mockSupabase.from
        .mockReturnValueOnce(
          chain(['select', 'eq', 'order'], {
            data: [
              { id: 'j1', employer_id: 'emp1', view_count: 50, is_active: true },
              { id: 'j2', employer_id: 'emp1', view_count: 30, is_active: false },
            ],
            error: null,
          }),
        )
        .mockReturnValueOnce(
          chain(['select', 'in'], {
            data: [{ job_id: 'j1' }, { job_id: 'j1' }, { job_id: 'j2' }],
            error: null,
          }),
        )

      const r = await analyticsService.getEmployerAnalytics('emp1')
      expect(r.totalViews).toBe(80)
      expect(r.activeJobs).toBe(1)
      expect(r.totalApplications).toBe(3)
    })

    it('handles zero jobs', async () => {
      mockSupabase.from
        .mockReturnValueOnce(chain(['select', 'eq', 'order'], { data: [], error: null }))
        .mockReturnValueOnce(chain(['select', 'in'], { data: [], error: null }))
      const r = await analyticsService.getEmployerAnalytics('emp1')
      expect(r.avgViewsPerJob).toBe(0)
    })

    it('throws on error', async () => {
      mockSupabase.from.mockReturnValue(
        chain(['select', 'eq', 'order'], { data: null, error: new Error('fail') }),
      )
      await expect(analyticsService.getEmployerAnalytics('emp1')).rejects.toThrow()
    })
  })

  describe('getViewsTimeline', () => {
    it('returns empty array (stub — needs job_views table)', async () => {
      const r = await analyticsService.getViewsTimeline('j1', 7)
      expect(r).toEqual([])
    })
  })

  describe('getCandidateLocations', () => {
    it('returns [] (stub)', async () => {
      expect(await analyticsService.getCandidateLocations()).toEqual([])
    })
  })

  describe('getApplicationTimeline', () => {
    it('returns timeline sorted ascending', async () => {
      const tl = [{ id: 't1', application_id: 'a1', status: 'pending', created_at: '2026-01-01' }]
      mockSupabase.from.mockReturnValue(chain(['select', 'eq', 'order'], { data: tl, error: null }))
      expect(await analyticsService.getApplicationTimeline('a1')).toEqual(tl)
    })

    it('returns [] when no timeline', async () => {
      mockSupabase.from.mockReturnValue(
        chain(['select', 'eq', 'order'], { data: null, error: null }),
      )
      expect(await analyticsService.getApplicationTimeline('a1')).toEqual([])
    })

    it('throws on error', async () => {
      mockSupabase.from.mockReturnValue(
        chain(['select', 'eq', 'order'], { data: null, error: new Error('fail') }),
      )
      await expect(analyticsService.getApplicationTimeline('a1')).rejects.toThrow()
    })
  })

  describe('getCandidateApplications', () => {
    it('groups timelines by application id', async () => {
      mockSupabase.from
        .mockReturnValueOnce(
          chain(['select', 'eq', 'order'], {
            data: [
              {
                id: 'a1',
                candidate_id: 'c1',
                job_id: 'j1',
                status: 'pending',
                applied_at: '2026-02-01',
              },
            ],
            error: null,
          }),
        )
        .mockReturnValueOnce(
          chain(['select', 'in', 'order'], {
            data: [{ id: 't1', application_id: 'a1', status: 'pending', created_at: '2026-02-01' }],
            error: null,
          }),
        )

      const r = await analyticsService.getCandidateApplications('c1')
      expect(r[0].timeline.length).toBe(1)
    })

    it('handles empty timelines', async () => {
      mockSupabase.from
        .mockReturnValueOnce(
          chain(['select', 'eq', 'order'], {
            data: [
              {
                id: 'a1',
                candidate_id: 'c1',
                job_id: 'j1',
                status: 'pending',
                applied_at: '2026-02-01',
              },
            ],
            error: null,
          }),
        )
        .mockReturnValueOnce(chain(['select', 'in', 'order'], { data: null, error: null }))

      const r = await analyticsService.getCandidateApplications('c1')
      expect(r[0].timeline).toEqual([])
    })
  })
})
