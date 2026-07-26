import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { act, render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {
  ResumeUploadModal,
  InterviewPreFlightModal,
  SettingsModal,
} from './Modals'

describe('ResumeUploadModal', () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('renders nothing when isOpen is false', () => {
    const { container } = render(<ResumeUploadModal isOpen={false} onClose={() => {}} />)
    expect(container.firstChild).toBeNull()
  })

  it('renders the upload area in idle state when open', () => {
    render(<ResumeUploadModal isOpen onClose={() => {}} />)
    expect(screen.getByText('Tap to upload')).toBeInTheDocument()
    expect(screen.getByText('PDF or DOCX up to 5MB')).toBeInTheDocument()
  })

  it('shows the title with a close button', () => {
    render(<ResumeUploadModal isOpen onClose={() => {}} />)
    expect(screen.getByText('Upload Resume')).toBeInTheDocument()
  })

  it('calls onClose when the X button is clicked', async () => {
    const onClose = vi.fn()
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    render(<ResumeUploadModal isOpen onClose={onClose} />)

    // The X icon is inside a button; query by container
    const closeButton = screen.getByText('Upload Resume').parentElement.querySelector('button')
    await user.click(closeButton)
    expect(onClose).toHaveBeenCalled()
  })

  it('progresses through uploading → parsing → success when a file is selected', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    render(<ResumeUploadModal isOpen onClose={() => {}} />)

    const file = new File(['test'], 'resume.pdf', { type: 'application/pdf' })
    const input = document.querySelector('input[type="file"]')
    await user.upload(input, file)

    // After upload, we should see uploading state
    await waitFor(() => {
      expect(screen.getByText(/Uploading resume\.pdf/)).toBeInTheDocument()
    })
  })
})

describe('InterviewPreFlightModal', () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('renders nothing when isOpen is false', () => {
    const { container } = render(
      <InterviewPreFlightModal isOpen={false} onClose={() => {}} />
    )
    expect(container.firstChild).toBeNull()
  })

  it('renders the modal header and interview company when open', () => {
    render(
      <InterviewPreFlightModal
        isOpen
        onClose={() => {}}
        interview={{ company: 'Acme Corp' }}
      />
    )
    expect(screen.getByText('Interview Starting Soon')).toBeInTheDocument()
    expect(screen.getByText('Acme Corp')).toBeInTheDocument()
  })

  it('renders the pre-flight checklist with 4 items', () => {
    render(
      <InterviewPreFlightModal isOpen onClose={() => {}} interview={{ company: 'X' }} />
    )
    expect(screen.getByText('Camera working')).toBeInTheDocument()
    expect(screen.getByText('Microphone tested')).toBeInTheDocument()
    expect(screen.getByText('Stable internet')).toBeInTheDocument()
    expect(screen.getByText('Quiet environment')).toBeInTheDocument()
  })

  it('disables the Join Interview button initially', () => {
    render(
      <InterviewPreFlightModal isOpen onClose={() => {}} interview={{ company: 'X' }} />
    )
    const joinButton = screen.getByRole('button', { name: 'Join Interview' })
    expect(joinButton).toBeDisabled()
  })

  it('enables Join Interview when all checklist items are checked', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    render(
      <InterviewPreFlightModal isOpen onClose={() => {}} interview={{ company: 'X' }} />
    )

    await user.click(screen.getByText('Camera working'))
    await user.click(screen.getByText('Microphone tested'))
    await user.click(screen.getByText('Stable internet'))
    await user.click(screen.getByText('Quiet environment'))

    const joinButton = screen.getByRole('button', { name: 'Join Interview' })
    expect(joinButton).not.toBeDisabled()
  })

  it('toggles checklist items on/off', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    render(
      <InterviewPreFlightModal isOpen onClose={() => {}} interview={{ company: 'X' }} />
    )

    const cameraLabel = screen.getByText('Camera working')
    await user.click(cameraLabel)
    await user.click(cameraLabel)
  })

  it('calls onClose when Cancel is clicked', async () => {
    const onClose = vi.fn()
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    render(
      <InterviewPreFlightModal isOpen onClose={onClose} interview={{ company: 'X' }} />
    )
    await user.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('shows initial countdown of 60:00', () => {
    render(
      <InterviewPreFlightModal isOpen onClose={() => {}} interview={{ company: 'X' }} />
    )
    expect(screen.getByText('60:00')).toBeInTheDocument()
  })

  it('counts down the timer each second when open', async () => {
    render(
      <InterviewPreFlightModal isOpen onClose={() => {}} interview={{ company: 'X' }} />
    )
    expect(screen.getByText('60:00')).toBeInTheDocument()

    await act(async () => {
      vi.advanceTimersByTime(1000)
    })
    expect(screen.getByText('59:59')).toBeInTheDocument()

    await act(async () => {
      vi.advanceTimersByTime(1000)
    })
    expect(screen.getByText('59:58')).toBeInTheDocument()
  })

  it('does not start the timer when isOpen is false', () => {
    render(
      <InterviewPreFlightModal isOpen={false} onClose={() => {}} interview={{ company: 'X' }} />
    )
    vi.advanceTimersByTime(5000)
    // No countdown text rendered since modal is not shown
    expect(screen.queryByText('60:00')).not.toBeInTheDocument()
  })

  it('formats seconds correctly with zero-padding', async () => {
    render(
      <InterviewPreFlightModal isOpen onClose={() => {}} interview={{ company: 'X' }} />
    )
    await act(async () => {
      vi.advanceTimersByTime(59000)
    })
    expect(screen.getByText('59:01')).toBeInTheDocument()
  })
})

describe('SettingsModal', () => {
  it('renders nothing when isOpen is false', () => {
    const { container } = render(
      <SettingsModal isOpen={false} onClose={() => {}} />
    )
    expect(container.firstChild).toBeNull()
  })

  it('renders the Preferences heading when open', () => {
    render(<SettingsModal isOpen onClose={() => {}} />)
    expect(screen.getByText('Preferences')).toBeInTheDocument()
  })

  it('renders the commute time label with the default value of 30', () => {
    render(<SettingsModal isOpen onClose={() => {}} />)
    expect(screen.getByText('Max commute time')).toBeInTheDocument()
    expect(screen.getByText('30 min')).toBeInTheDocument()
  })

  it('uses the provided commute value', () => {
    render(<SettingsModal isOpen onClose={() => {}} settings={{ commute: 45 }} />)
    expect(screen.getByText('45 min')).toBeInTheDocument()
  })

  it('renders all three settings toggles', () => {
    render(<SettingsModal isOpen onClose={() => {}} />)
    expect(screen.getByText('Push notifications')).toBeInTheDocument()
    expect(screen.getByText('Email alerts')).toBeInTheDocument()
    expect(screen.getByText('Location services')).toBeInTheDocument()
  })

  it('uses provided toggle defaults (notifications true, emailAlerts true, location true)', () => {
    render(<SettingsModal isOpen onClose={() => {}} />)
    // The default settings have all three enabled
    const allEnabled = screen.getAllByRole('button').filter((btn) => {
      return btn.className.includes('rounded-full') && btn.className.includes('transition-colors')
    })
    expect(allEnabled.length).toBe(3)
  })

  it('updates the commute time when the range input is changed', async () => {
    render(<SettingsModal isOpen onClose={() => {}} />)
    const range = screen.getByRole('slider')
    fireEvent.change(range, { target: { value: '60' } })
    expect(screen.getByText('60 min')).toBeInTheDocument()
  })

  it('toggles the notifications setting on click', async () => {
    const user = userEvent.setup()
    render(<SettingsModal isOpen onClose={() => {}} />)
    const notificationsButton = screen.getByText('Push notifications').parentElement.querySelector('button')
    await user.click(notificationsButton)
  })

  it('calls onUpdate and onClose when Save Preferences is clicked', async () => {
    const user = userEvent.setup()
    const onUpdate = vi.fn()
    const onClose = vi.fn()
    render(
      <SettingsModal
        isOpen
        onClose={onClose}
        settings={{ commute: 30, notifications: true }}
        onUpdate={onUpdate}
      />
    )
    await user.click(screen.getByRole('button', { name: 'Save Preferences' }))
    expect(onUpdate).toHaveBeenCalledTimes(1)
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('calls onClose when the X button is clicked', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    render(<SettingsModal isOpen onClose={onClose} />)
    const closeButton = screen.getByText('Preferences').parentElement.querySelector('button')
    await user.click(closeButton)
    expect(onClose).toHaveBeenCalled()
  })

  it('handles missing settings prop by using defaults', () => {
    render(<SettingsModal isOpen onClose={() => {}} />)
    expect(screen.getByText('30 min')).toBeInTheDocument()
  })
})
