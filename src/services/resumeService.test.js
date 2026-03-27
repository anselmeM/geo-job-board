import { describe, it, expect, vi, beforeEach } from 'vitest'
import { resumeService } from '../services/resumeService'

// Mock supabase
const mockSupabase = {
  from: vi.fn(() => ({
    select: vi.fn(() => Promise.resolve({ data: [], error: null })),
    insert: vi.fn(() => ({
      select: vi.fn(() => ({
        single: vi.fn(() => Promise.resolve({ data: null, error: null })),
      })),
    })),
    update: vi.fn(() => ({
      eq: vi.fn(() => Promise.resolve({ error: null })),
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

vi.mock('../lib/supabase', () => ({ supabase: mockSupabase }))

describe('resumeService', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('getResumes', () => {
    it('should return empty array when no resumes', async () => {
      mockSupabase.from.mockReturnValue({
        select: vi.fn().mockResolvedValue({ data: [], error: null }),
      })

      const result = await resumeService.getResumes()
      expect(result).toEqual([])
    })

    it('should return resumes when found', async () => {
      const mockResumes = [
        { id: '1', filename: 'resume1.pdf' },
        { id: '2', filename: 'resume2.pdf' },
      ]

      mockSupabase.from.mockReturnValue({
        select: vi.fn().mockResolvedValue({ data: mockResumes, error: null }),
      })

      const result = await resumeService.getResumes()
      expect(result).toEqual(mockResumes)
    })
  })

  describe('getPrimaryResume', () => {
    it('should return primary resume when found', async () => {
      const mockResume = { id: '1', filename: 'primary.pdf', is_primary: true }

      mockSupabase.from.mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            single: vi.fn().mockResolvedValue({ data: mockResume, error: null }),
          }),
        }),
      })

      const result = await resumeService.getPrimaryResume()
      expect(result).toEqual(mockResume)
    })

    it('should return null when no primary resume', async () => {
      mockSupabase.from.mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            single: vi.fn().mockResolvedValue({ data: null, error: { code: 'PGRST116' } }),
          }),
        }),
      })

      const result = await resumeService.getPrimaryResume()
      expect(result).toBeNull()
    })
  })

  describe('uploadResume', () => {
    it('should validate file type - reject invalid type', async () => {
      const mockFile = new File(['test'], 'resume.exe', { type: 'application/x-executable' })

      await expect(resumeService.uploadResume(mockFile, 'candidate-1')).rejects.toThrow(
        'Invalid file type. Please upload a PDF or DOCX file.'
      )
    })

    it('should validate file size - reject oversized file', async () => {
      // Create a file larger than 5MB
      const largeContent = new Array(6 * 1024 * 1024).fill('x').join('')
      const mockFile = new File([largeContent], 'resume.pdf', { type: 'application/pdf' })

      await expect(resumeService.uploadResume(mockFile, 'candidate-1')).rejects.toThrow(
        'File too large. Maximum size is 5MB.'
      )
    })

    it('should upload valid PDF file', async () => {
      const mockFile = new File(['test content'], 'resume.pdf', { type: 'application/pdf' })

      mockSupabase.storage.from.mockReturnValue({
        upload: vi.fn().mockResolvedValue({ error: null }),
        getPublicUrl: vi.fn().mockReturnValue({
          data: { publicUrl: 'https://storage.test.com/resumes/test.pdf' },
        }),
      })

      mockSupabase.from.mockReturnValue({
        insert: vi.fn().mockReturnValue({
          select: vi.fn().mockReturnValue({
            single: vi.fn().mockResolvedValue({
              data: { id: '1', filename: 'resume.pdf' },
              error: null,
            }),
          }),
        }),
      })

      const result = await resumeService.uploadResume(mockFile, 'candidate-1')
      expect(result).toBeDefined()
      expect(result.filename).toBe('resume.pdf')
    })

    it('should upload valid DOCX file', async () => {
      const mockFile = new File(['test'], 'resume.docx', {
        type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      })

      mockSupabase.storage.from.mockReturnValue({
        upload: vi.fn().mockResolvedValue({ error: null }),
        getPublicUrl: vi.fn().mockReturnValue({
          data: { publicUrl: 'https://storage.test.com/resumes/test.docx' },
        }),
      })

      mockSupabase.from.mockReturnValue({
        insert: vi.fn().mockReturnValue({
          select: vi.fn().mockReturnValue({
            single: vi.fn().mockResolvedValue({
              data: { id: '1', filename: 'resume.docx' },
              error: null,
            }),
          }),
        }),
      })

      const result = await resumeService.uploadResume(mockFile, 'candidate-1')
      expect(result).toBeDefined()
    })
  })

  describe('setPrimaryResume', () => {
    it('should set resume as primary', async () => {
      mockSupabase.from.mockReturnValue({
        update: vi.fn()
          .mockReturnValue({
            eq: vi.fn().mockResolvedValue({ error: null }),
          })
          .mockReturnValueOnce({
            eq: vi.fn().mockResolvedValue({ error: null }),
          })
          .mockReturnValueOnce({
            eq: vi.fn().mockReturnValue({
              select: vi.fn().mockReturnValue({
                single: vi.fn().mockResolvedValue({
                  data: { id: '1', is_primary: true },
                  error: null,
                }),
              }),
            }),
          }),
      })

      const result = await resumeService.setPrimaryResume('1', 'candidate-1')
      expect(result).toBeDefined()
    })
  })

  describe('deleteResume', () => {
    it('should delete resume and storage file', async () => {
      const mockResume = {
        id: '1',
        storage_path: 'https://storage.test.com/resumes/candidate-1/123.pdf',
      }

      mockSupabase.from.mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            single: vi.fn().mockResolvedValue({ data: mockResume, error: null }),
          }),
        }),
      })

      mockSupabase.storage.from.mockReturnValue({
        remove: vi.fn().mockResolvedValue({ error: null }),
      })

      // Delete call
      mockSupabase.from.mockReturnValue({
        delete: vi.fn().mockReturnValue({
          eq: vi.fn().mockResolvedValue({ error: null }),
        }),
      })

      await expect(resumeService.deleteResume('1')).resolves.toBeUndefined()
    })
  })
})