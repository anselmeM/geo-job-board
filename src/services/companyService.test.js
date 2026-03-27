// Mock supabase for testing
const mockSupabase = {
  from: vi.fn(() => ({
    select: vi.fn(() => ({
      eq: vi.fn(() => ({
        single: vi.fn(() => Promise.resolve({ data: null, error: null })),
        then: vi.fn(),
      })),
      then: vi.fn(),
    })),
    insert: vi.fn(() => ({
      select: vi.fn(() => ({
        single: vi.fn(() => Promise.resolve({ data: null, error: null })),
      })),
    })),
    update: vi.fn(() => ({
      eq: vi.fn(() => ({
        select: vi.fn(() => ({
          single: vi.fn(() => Promise.resolve({ data: null, error: null })),
        })),
      })),
    })),
    delete: vi.fn(() => ({
      eq: vi.fn(() => Promise.resolve({ error: null })),
    })),
  })),
  storage: {
    from: vi.fn(() => ({
      upload: vi.fn(() => Promise.resolve({ error: null })),
      getPublicUrl: vi.fn(() => ({ data: { publicUrl: 'https://example.com/test.pdf' } })),
      remove: vi.fn(() => Promise.resolve({ error: null })),
    })),
  },
}

vi.mock('../lib/supabase', () => ({
  supabase: mockSupabase,
}))

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { companyService } from '../services/companyService'

describe('companyService', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('getCompanyByEmployer', () => {
    it('should return company when found', async () => {
      const mockCompany = {
        id: '123',
        employer_id: 'employer-1',
        name: 'Test Corp',
      }

      mockSupabase.from.mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            single: vi.fn().mockResolvedValue({ data: mockCompany, error: null }),
          }),
        }),
      })

      const result = await companyService.getCompanyByEmployer('employer-1')
      expect(result).toEqual(mockCompany)
    })

    it('should return null when company not found', async () => {
      mockSupabase.from.mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            single: vi.fn().mockResolvedValue({ data: null, error: { code: 'PGRST116' } }),
          }),
        }),
      })

      const result = await companyService.getCompanyByEmployer('employer-1')
      expect(result).toBeNull()
    })

    it('should throw error for unexpected errors', async () => {
      mockSupabase.from.mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            single: vi.fn().mockResolvedValue({ data: null, error: { code: 'OTHER' } }),
          }),
        }),
      })

      await expect(companyService.getCompanyByEmployer('employer-1')).rejects.toThrow()
    })
  })

  describe('createCompany', () => {
    it('should create company with valid data', async () => {
      const companyData = {
        employerId: 'employer-1',
        name: 'New Company',
        description: 'Test description',
        website: 'https://test.com',
      }

      const expectedResponse = { id: '123', ...companyData }

      mockSupabase.from.mockReturnValue({
        insert: vi.fn().mockReturnValue({
          select: vi.fn().mockReturnValue({
            single: vi.fn().mockResolvedValue({ data: expectedResponse, error: null }),
          }),
        }),
      })

      const result = await companyService.createCompany(companyData)
      expect(result).toEqual(expectedResponse)
    })

    it('should throw error on failure', async () => {
      mockSupabase.from.mockReturnValue({
        insert: vi.fn().mockReturnValue({
          select: vi.fn().mockReturnValue({
            single: vi.fn().mockResolvedValue({ data: null, error: new Error('Insert failed') }),
          }),
        }),
      })

      await expect(companyService.createCompany({ name: 'Test' })).rejects.toThrow()
    })
  })

  describe('updateCompany', () => {
    it('should update company with valid data', async () => {
      const updateData = {
        name: 'Updated Name',
        description: 'Updated description',
      }

      const expectedResponse = { id: '123', ...updateData }

      mockSupabase.from.mockReturnValue({
        update: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            select: vi.fn().mockReturnValue({
              single: vi.fn().mockResolvedValue({ data: expectedResponse, error: null }),
            }),
          }),
        }),
      })

      const result = await companyService.updateCompany('123', updateData)
      expect(result).toEqual(expectedResponse)
    })
  })

  describe('deleteCompany', () => {
    it('should delete company successfully', async () => {
      mockSupabase.from.mockReturnValue({
        delete: vi.fn().mockReturnValue({
          eq: vi.fn().mockResolvedValue({ error: null }),
        }),
      })

      await expect(companyService.deleteCompany('123')).resolves.toBeUndefined()
    })

    it('should throw error on failure', async () => {
      mockSupabase.from.mockReturnValue({
        delete: vi.fn().mockReturnValue({
          eq: vi.fn().mockResolvedValue({ error: new Error('Delete failed') }),
        }),
      })

      await expect(companyService.deleteCompany('123')).rejects.toThrow()
    })
  })

  describe('uploadLogo', () => {
    it('should upload logo and return public URL', async () => {
      const mockFile = new File(['test'], 'logo.png', { type: 'image/png' })
      
      mockSupabase.storage.from.mockReturnValue({
        upload: vi.fn().mockResolvedValue({ error: null }),
        getPublicUrl: vi.fn().mockReturnValue({ 
          data: { publicUrl: 'https://storage.test.com/logos/logo.png' } 
        }),
      })

      const result = await companyService.uploadLogo(mockFile, 'employer-1')
      expect(result).toBe('https://storage.test.com/logos/logo.png')
    })

    it('should throw error on upload failure', async () => {
      const mockFile = new File(['test'], 'logo.png', { type: 'image/png' })
      
      mockSupabase.storage.from.mockReturnValue({
        upload: vi.fn().mockResolvedValue({ error: new Error('Upload failed') }),
      })

      await expect(companyService.uploadLogo(mockFile, 'employer-1')).rejects.toThrow()
    })
  })
})