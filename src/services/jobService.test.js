import { describe, it, expect, vi } from 'vitest'
import { jobService } from './jobService'
import { geocodingService } from './geocodingService'

const mockSupabase = vi.hoisted(() => ({
  from: vi.fn(),
  rpc: vi.fn(),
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

describe('jobService', () => {
  describe('getJobs', () => {
    const mockJobs = [
      {
        id: '1',
        title: 'Dev',
        latitude: 40.7,
        longitude: -74,
        is_active: true,
        view_count: 42,
        salary_currency: 'USD',
        salary_min: 80000,
        salary_max: 120000,
        created_at: '2026-01-15T10:00:00Z',
        job_type: 'remote',
        location_city: 'NYC',
        company_name: 'Acme',
      },
      {
        id: '2',
        title: 'Backend',
        latitude: 34.05,
        longitude: -118.25,
        is_active: true,
        view_count: 10,
        salary_currency: 'USD',
        salary_min: 90000,
        salary_max: 130000,
        created_at: '2026-02-10T10:00:00Z',
        job_type: 'on-site',
        location_city: 'LA',
        company_name: 'Beta',
      },
    ]

    it('fetches active jobs sorted by newest first', async () => {
      mockSupabase.from.mockReturnValue(
        chain(['select', 'eq', 'order', 'or', 'range'], { data: mockJobs, error: null, count: 2 }),
      )
      const result = await jobService.getJobs()
      expect(result.jobs).toEqual(mockJobs)
      expect(result.total).toBe(2)
    })

    it('delegates to nearby_jobs RPC when location is provided', async () => {
      const nearbyResults = [{ id: '1', title: 'Dev', distance_miles: 10 }]
      mockSupabase.rpc.mockResolvedValue({ data: nearbyResults, error: null })
      const result = await jobService.getJobs({ locationLat: 40.7, locationLng: -74, distance: 50 })
      expect(mockSupabase.rpc).toHaveBeenCalledWith('nearby_jobs', {
        p_lat: 40.7,
        p_lng: -74,
        radius_miles: 50,
        page_num: 1,
        page_size: 20,
      })
      expect(result.jobs).toEqual(nearbyResults)
    })

    it('throws when nearby_jobs RPC fails', async () => {
      mockSupabase.rpc.mockResolvedValue({ data: null, error: new Error('rpc fail') })
      await expect(
        jobService.getJobs({ locationLat: 40.7, locationLng: -74, distance: 50 }),
      ).rejects.toThrow('rpc fail')
    })

    it('re-throws supabase errors', async () => {
      mockSupabase.from.mockReturnValue(
        chain(['select', 'eq', 'order', 'or', 'range'], {
          data: null,
          error: new Error('fail'),
          count: 0,
        }),
      )
      await expect(jobService.getJobs()).rejects.toThrow('fail')
    })
  })

  describe('getJobById', () => {
    it('fetches a single job with company info', async () => {
      const job = { id: '1', title: 'Dev', companies: { id: 'c1', name: 'Acme' } }
      mockSupabase.from.mockReturnValue(
        chain(['select', 'eq', 'single'], { data: job, error: null }),
      )
      const result = await jobService.getJobById('1')
      expect(result).toEqual(job)
    })

    it('throws on fetch error', async () => {
      mockSupabase.from.mockReturnValue(
        chain(['select', 'eq', 'single'], { data: null, error: new Error('fail') }),
      )
      await expect(jobService.getJobById('x')).rejects.toThrow()
    })
  })

  describe('getEmployerJobs', () => {
    it('fetches jobs for an employer sorted by newest first', async () => {
      const jobs = [{ id: '1', employer_id: 'emp1' }]
      mockSupabase.from.mockReturnValue(
        chain(['select', 'eq', 'order'], { data: jobs, error: null }),
      )
      const result = await jobService.getEmployerJobs('emp1')
      expect(result).toEqual(jobs)
    })
  })

  describe('createJob', () => {
    it('creates a job and returns the inserted record', async () => {
      const expected = { id: '1', title: 'New' }
      mockSupabase.from.mockReturnValue(
        chain(['insert', 'select', 'single'], { data: expected, error: null }),
      )
      const result = await jobService.createJob({ title: 'New' }, 'emp1')
      expect(result).toEqual(expected)
    })
  })

  describe('updateJob', () => {
    it('updates a job and returns the updated record', async () => {
      const expected = { id: '1', title: 'Updated' }
      mockSupabase.from.mockReturnValue(
        chain(['update', 'eq', 'select', 'single'], { data: expected, error: null }),
      )
      const result = await jobService.updateJob('1', { title: 'Updated' })
      expect(result).toEqual(expected)
    })
  })

  describe('deleteJob', () => {
    it('soft-deletes a job by deactivating it', async () => {
      mockSupabase.from.mockReturnValue(chain(['update', 'eq'], { error: null }))
      await expect(jobService.deleteJob('1')).resolves.toBeUndefined()
    })
  })

  describe('incrementViewCount', () => {
    it('calls the RPC and logs errors gracefully', async () => {
      const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
      mockSupabase.rpc.mockResolvedValue({ error: new Error('fail') })
      await jobService.incrementViewCount('1')
      expect(spy).toHaveBeenCalled()
      spy.mockRestore()
    })
  })

  describe('getJobApplications', () => {
    it('fetches applications with candidate and resume embeds', async () => {
      const rows = [{ id: 'app-1', status: 'pending' }]
      mockSupabase.from.mockReturnValue(
        chain(['select', 'eq', 'order'], { data: rows, error: null }),
      )
      await expect(jobService.getJobApplications('job-1')).resolves.toEqual(rows)
      expect(mockSupabase.from).toHaveBeenCalledWith('applications')
    })

    it('throws when the query fails', async () => {
      mockSupabase.from.mockReturnValue(
        chain(['select', 'eq', 'order'], { data: null, error: new Error('fail') }),
      )
      await expect(jobService.getJobApplications('job-1')).rejects.toThrow('fail')
    })
  })
})

describe('geocodingService', () => {
  it('geocodes an address returning lat/lng/displayName', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve([{ lat: '40.7128', lon: '-74.006', display_name: 'NYC' }]),
    })
    const result = await geocodingService.geocodeAddress('New York')
    expect(result).toEqual({ lat: 40.7128, lng: -74.006, displayName: 'NYC' })
  })

  it('returns null when no results found', async () => {
    global.fetch = vi.fn().mockResolvedValue({ ok: true, json: () => Promise.resolve([]) })
    expect(await geocodingService.geocodeAddress('nowhere')).toBeNull()
  })

  it('returns null when the response is not ok', async () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    global.fetch = vi
      .fn()
      .mockResolvedValue({ ok: false, status: 503, json: () => Promise.resolve({}) })
    expect(await geocodingService.geocodeAddress('x')).toBeNull()
    expect(spy).toHaveBeenCalled()
    spy.mockRestore()
  })

  it('returns null on network errors', async () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    global.fetch = vi.fn().mockRejectedValue(new Error('network'))
    expect(await geocodingService.geocodeAddress('x')).toBeNull()
    spy.mockRestore()
  })

  it('encodes the address in the Nominatim URL', async () => {
    global.fetch = vi.fn().mockResolvedValue({ json: () => Promise.resolve([]) })
    await geocodingService.geocodeAddress('San Francisco, CA')
    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining('nominatim.openstreetmap.org'),
    )
    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining(encodeURIComponent('San Francisco, CA')),
    )
  })
})
