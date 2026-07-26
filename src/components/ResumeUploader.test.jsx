import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import ResumeUploader, { ResumeCard } from '../components/ResumeUploader'

// Mock resumeService
vi.mock('../services/resumeService', () => ({
  default: {
    uploadResume: vi.fn(),
  },
}))

import resumeService from '../services/resumeService'

describe('ResumeUploader', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should render upload area', () => {
    render(<ResumeUploader candidateId="test-candidate" />)
    expect(screen.getByText(/Upload Resume/)).toBeInTheDocument()
  })

  it('should render file input with accept attribute', () => {
    render(<ResumeUploader candidateId="test-candidate" />)
    const input = screen.getByLabelText(/Upload Resume/)
    expect(input).toHaveAttribute('accept', '.pdf,.doc,.docx')
  })

  it('should show uploading state during upload', async () => {
    const user = userEvent.setup()
    resumeService.uploadResume.mockImplementation(() => new Promise(() => {})) // Never resolves

    render(<ResumeUploader candidateId="test-candidate" />)
    
    const input = screen.getByLabelText(/Upload Resume/)
    const file = new File(['test'], 'resume.pdf', { type: 'application/pdf' })
    
    await user.upload(input, file)
    
    await waitFor(() => {
      expect(screen.getByText(/Uploading/)).toBeInTheDocument()
    })
  })

  it('should call onUploadComplete on successful upload', async () => {
    const user = userEvent.setup()
    const onUploadComplete = vi.fn()
    resumeService.uploadResume.mockResolvedValue({ id: '1', filename: 'resume.pdf' })

    render(<ResumeUploader candidateId="test-candidate" onUploadComplete={onUploadComplete} />)
    
    const input = screen.getByLabelText(/Upload Resume/)
    const file = new File(['test'], 'resume.pdf', { type: 'application/pdf' })
    
    await user.upload(input, file)

    await waitFor(() => {
      expect(onUploadComplete).toHaveBeenCalledWith({ id: '1', filename: 'resume.pdf' })
    })
  })

  it('should show error on failed upload', async () => {
    const user = userEvent.setup()
    resumeService.uploadResume.mockRejectedValue(new Error('Upload failed'))

    render(<ResumeUploader candidateId="test-candidate" />)
    
    const input = screen.getByLabelText(/Upload Resume/)
    const file = new File(['test'], 'resume.pdf', { type: 'application/pdf' })
    
    await user.upload(input, file)

    await waitFor(() => {
      expect(screen.getByText(/Upload failed/)).toBeInTheDocument()
    })
  })

  it('should show accepted file types in helper text', () => {
    render(<ResumeUploader candidateId="test-candidate" />)
    expect(screen.getByText(/PDF, DOC, DOCX up to 5MB/)).toBeInTheDocument()
  })
})

describe('ResumeCard', () => {
  const mockResume = {
    id: '1',
    filename: 'my-resume.pdf',
    created_at: '2024-01-01T10:00:00Z',
    is_primary: false,
  }

  it('should render filename', () => {
    render(<ResumeCard resume={mockResume} />)
    expect(screen.getByText('my-resume.pdf')).toBeInTheDocument()
  })

  it('should show "Primary" badge when is_primary is true', () => {
    render(<ResumeCard resume={{ ...mockResume, is_primary: true }} />)
    expect(screen.getByText('Primary')).toBeInTheDocument()
  })

  it('should show "Set as primary" button when not primary', () => {
    render(<ResumeCard resume={mockResume} onSetPrimary={() => {}} />)
    expect(screen.getByText('Set as primary')).toBeInTheDocument()
  })

  it('should call onSetPrimary when button clicked', async () => {
    const user = userEvent.setup()
    const onSetPrimary = vi.fn()

    render(<ResumeCard resume={mockResume} onSetPrimary={onSetPrimary} />)
    
    await user.click(screen.getByText('Set as primary'))
    
    expect(onSetPrimary).toHaveBeenCalledWith('1')
  })

  it('should call onDelete when delete button clicked', async () => {
    const user = userEvent.setup()
    const onDelete = vi.fn()

    render(<ResumeCard resume={mockResume} onDelete={onDelete} />)
    
    const buttons = screen.getAllByRole('button')
    const deleteButton = buttons[buttons.length - 1]
    await user.click(deleteButton)
    
    expect(onDelete).toHaveBeenCalledWith('1')
  })

  it('should not show primary button when showPrimary is false', () => {
    render(<ResumeCard resume={mockResume} showPrimary={false} />)
    expect(screen.queryByText('Set as primary')).not.toBeInTheDocument()
  })
})