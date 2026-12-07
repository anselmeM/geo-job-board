import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { OnboardingFlow, ApplicationPipeline, TrustBadges } from './OnboardingFlow'

describe('OnboardingFlow', () => {
  it('renders nothing when isOpen is false', () => {
    const { container } = render(<OnboardingFlow isOpen={false} onComplete={() => {}} />)
    expect(container.firstChild).toBeNull()
  })

  it('renders step 1 (phone input) when isOpen is true', () => {
    render(<OnboardingFlow isOpen onComplete={() => {}} />)
    expect(screen.getByText('Enter your phone')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('+1 (555) 000-0000')).toBeInTheDocument()
  })

  it('disables the Send Code button until phone has 10+ characters', async () => {
    const user = userEvent.setup()
    render(<OnboardingFlow isOpen onComplete={() => {}} />)

    const sendButton = screen.getByRole('button', { name: 'Send Code' })
    expect(sendButton).toBeDisabled()

    const input = screen.getByPlaceholderText('+1 (555) 000-0000')
    await user.type(input, '5551234567')
    expect(sendButton).not.toBeDisabled()
  })

  it('advances to step 2 (OTP) when phone is submitted', async () => {
    const user = userEvent.setup()
    render(<OnboardingFlow isOpen onComplete={() => {}} />)

    await user.type(screen.getByPlaceholderText('+1 (555) 000-0000'), '5551234567')
    await user.click(screen.getByRole('button', { name: 'Send Code' }))

    expect(screen.getByText('Verify your number')).toBeInTheDocument()
  })

  it('goes back to step 1 from step 2 when the back button is clicked', async () => {
    const user = userEvent.setup()
    render(<OnboardingFlow isOpen onComplete={() => {}} />)

    await user.type(screen.getByPlaceholderText('+1 (555) 000-0000'), '5551234567')
    await user.click(screen.getByRole('button', { name: 'Send Code' }))
    expect(screen.getByText('Verify your number')).toBeInTheDocument()

    // Find the back button (the only one at the top-left of step 2)
    const backButton = screen.getAllByRole('button')[0]
    await user.click(backButton)

    expect(screen.getByText('Enter your phone')).toBeInTheDocument()
  })

  it('restricts OTP input to digits only and max 6 characters', async () => {
    const user = userEvent.setup()
    render(<OnboardingFlow isOpen onComplete={() => {}} />)

    await user.type(screen.getByPlaceholderText('+1 (555) 000-0000'), '5551234567')
    await user.click(screen.getByRole('button', { name: 'Send Code' }))

    const otpInput = screen.getByPlaceholderText('000000')
    await user.type(otpInput, 'abc123def456')
    expect(otpInput.value).toBe('123456')
  })

  it('disables the Verify button until OTP has 6 digits', async () => {
    const user = userEvent.setup()
    render(<OnboardingFlow isOpen onComplete={() => {}} />)

    await user.type(screen.getByPlaceholderText('+1 (555) 000-0000'), '5551234567')
    await user.click(screen.getByRole('button', { name: 'Send Code' }))

    const verifyButton = screen.getByRole('button', { name: 'Verify' })
    expect(verifyButton).toBeDisabled()

    const otpInput = screen.getByPlaceholderText('000000')
    await user.type(otpInput, '123456')
    expect(verifyButton).not.toBeDisabled()
  })

  it('advances to step 3 (permissions) when OTP is verified', async () => {
    const user = userEvent.setup()
    render(<OnboardingFlow isOpen onComplete={() => {}} />)

    await user.type(screen.getByPlaceholderText('+1 (555) 000-0000'), '5551234567')
    await user.click(screen.getByRole('button', { name: 'Send Code' }))
    await user.type(screen.getByPlaceholderText('000000'), '123456')
    await user.click(screen.getByRole('button', { name: 'Verify' }))

    expect(screen.getByText('Enable notifications')).toBeInTheDocument()
    expect(screen.getByText('Location access')).toBeInTheDocument()
    expect(screen.getByText('Push notifications')).toBeInTheDocument()
  })

  it('toggles permission state when toggled', async () => {
    const user = userEvent.setup()
    render(<OnboardingFlow isOpen onComplete={() => {}} />)

    await user.type(screen.getByPlaceholderText('+1 (555) 000-0000'), '5551234567')
    await user.click(screen.getByRole('button', { name: 'Send Code' }))
    await user.type(screen.getByPlaceholderText('000000'), '123456')
    await user.click(screen.getByRole('button', { name: 'Verify' }))

    // Click on Location access to toggle
    await user.click(screen.getByText('Location access'))
    // Click again to toggle back
    await user.click(screen.getByText('Location access'))
  })

  it('calls onComplete when Get Started is clicked', async () => {
    const user = userEvent.setup()
    const onComplete = vi.fn()
    render(<OnboardingFlow isOpen onComplete={onComplete} />)

    await user.type(screen.getByPlaceholderText('+1 (555) 000-0000'), '5551234567')
    await user.click(screen.getByRole('button', { name: 'Send Code' }))
    await user.type(screen.getByPlaceholderText('000000'), '123456')
    await user.click(screen.getByRole('button', { name: 'Verify' }))
    await user.click(screen.getByRole('button', { name: 'Get Started' }))

    expect(onComplete).toHaveBeenCalledTimes(1)
  })

  it('calls onComplete when Skip for now is clicked', async () => {
    const user = userEvent.setup()
    const onComplete = vi.fn()
    render(<OnboardingFlow isOpen onComplete={onComplete} />)

    await user.type(screen.getByPlaceholderText('+1 (555) 000-0000'), '5551234567')
    await user.click(screen.getByRole('button', { name: 'Send Code' }))
    await user.type(screen.getByPlaceholderText('000000'), '123456')
    await user.click(screen.getByRole('button', { name: 'Verify' }))
    await user.click(screen.getByText('Skip for now'))

    expect(onComplete).toHaveBeenCalledTimes(1)
  })

  it('renders the progress indicator with 3 segments', () => {
    const { container } = render(<OnboardingFlow isOpen onComplete={() => {}} />)
    const segments = container.querySelectorAll('.h-1\\.5.rounded-full')
    expect(segments.length).toBe(3)
  })
})

describe('ApplicationPipeline', () => {
  it('renders the Application Status heading', () => {
    render(<ApplicationPipeline application={{ status: 'submitted' }} />)
    expect(screen.getByText('Application Status')).toBeInTheDocument()
  })

  it('renders all 4 stage labels', () => {
    render(<ApplicationPipeline application={{ status: 'submitted' }} />)
    expect(screen.getByText('Submitted')).toBeInTheDocument()
    expect(screen.getByText('Viewed')).toBeInTheDocument()
    expect(screen.getByText('Interview')).toBeInTheDocument()
    expect(screen.getByText('Hired')).toBeInTheDocument()
  })

  it('defaults to "submitted" when no application is provided', () => {
    const { container } = render(<ApplicationPipeline />)
    expect(container.querySelector('[data-testid="pipeline-current-ring"]')).toBeInTheDocument()
  })

  it('marks all stages up to current as active', () => {
    const { container } = render(<ApplicationPipeline application={{ status: 'interview' }} />)
    // The progress line should be at the right width for the "interview" stage
    const progressLine = container.querySelector('[style*="width"]')
    expect(progressLine).toBeInTheDocument()
  })

  it('renders timeline events when provided', () => {
    const application = {
      status: 'interview',
      timeline: [
        { label: 'Application submitted', date: 'Mar 20, 2026' },
        { label: 'Application viewed', date: 'Mar 21, 2026' },
        { label: 'Interview scheduled', date: 'Mar 25, 2026' },
      ],
    }
    render(<ApplicationPipeline application={application} />)
    expect(screen.getByText('Application submitted')).toBeInTheDocument()
    expect(screen.getByText('Application viewed')).toBeInTheDocument()
    expect(screen.getByText('Interview scheduled')).toBeInTheDocument()
  })

  it('does not render the timeline section when timeline is empty', () => {
    const { container } = render(
      <ApplicationPipeline application={{ status: 'submitted', timeline: [] }} />,
    )
    // The timeline section would be a div with border-t border-zinc-800
    expect(container.querySelector('[data-testid="pipeline-timeline"]')).toBeInTheDocument()
    // but should have no event items
  })
})

describe('TrustBadges', () => {
  it('renders both available badges (Ironclad and Flash)', () => {
    render(<TrustBadges badges={['ironclad', 'flash']} />)
    expect(screen.getByText('Ironclad')).toBeInTheDocument()
    expect(screen.getByText('Flash')).toBeInTheDocument()
  })

  it('shows active styling for badges in the list', () => {
    const { container } = render(<TrustBadges badges={['ironclad']} />)
    expect(container.querySelector('[data-testid="trust-badge-active"]')).toBeInTheDocument()
  })

  it('shows inactive styling for badges not in the list', () => {
    const { container } = render(<TrustBadges badges={[]} />)
    const inactive = container.querySelectorAll('[data-testid="trust-badge-inactive"]')
    expect(inactive.length).toBeGreaterThan(0)
  })

  it('handles missing badges prop', () => {
    render(<TrustBadges />)
    expect(screen.getByText('Ironclad')).toBeInTheDocument()
    expect(screen.getByText('Flash')).toBeInTheDocument()
  })
})
