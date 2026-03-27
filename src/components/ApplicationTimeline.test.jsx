import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { ApplicationTimeline, ApplicationStatusBadge, ApplicationCard } from '../components/ApplicationTimeline'

describe('ApplicationTimeline', () => {
  it('should render empty state when no timeline', () => {
    render(<ApplicationTimeline timeline={null} />)
    expect(screen.getByText(/Applied on/)).toBeInTheDocument()
  })

  it('should render empty state for empty array', () => {
    render(<ApplicationTimeline timeline={[]} />)
    expect(screen.getByText(/Applied on/)).toBeInTheDocument()
  })

  it('should render timeline events', () => {
    const timeline = [
      { id: '1', status: 'pending', created_at: '2024-01-01T10:00:00Z' },
      { id: '2', status: 'viewed', created_at: '2024-01-02T10:00:00Z' },
    ]

    render(<ApplicationTimeline timeline={timeline} />)
    expect(screen.getByText(/Pending/)).toBeInTheDocument()
    expect(screen.getByText(/Viewed/)).toBeInTheDocument()
  })

  it('should show current status indicator', () => {
    const timeline = [
      { id: '1', status: 'pending', created_at: '2024-01-01T10:00:00Z' },
      { id: '2', status: 'accepted', created_at: '2024-01-02T10:00:00Z' },
    ]

    render(<ApplicationTimeline timeline={timeline} />)
    expect(screen.getByText(/\(Current\)/)).toBeInTheDocument()
  })
})

describe('ApplicationStatusBadge', () => {
  it('should render pending status', () => {
    render(<ApplicationStatusBadge status="pending" />)
    expect(screen.getByText('Pending')).toBeInTheDocument()
  })

  it('should render viewed status', () => {
    render(<ApplicationStatusBadge status="viewed" />)
    expect(screen.getByText('Viewed')).toBeInTheDocument()
  })

  it('should render accepted status', () => {
    render(<ApplicationStatusBadge status="accepted" />)
    expect(screen.getByText('Accepted')).toBeInTheDocument()
  })

  it('should render rejected status', () => {
    render(<ApplicationStatusBadge status="rejected" />)
    expect(screen.getByText('Rejected')).toBeInTheDocument()
  })

  it('should default to pending for unknown status', () => {
    render(<ApplicationStatusBadge status="unknown" />)
    expect(screen.getByText('Pending')).toBeInTheDocument()
  })
})

describe('ApplicationCard', () => {
  const mockApplication = {
    job: {
      title: 'Software Engineer',
      company_name: 'Tech Corp',
      location_city: 'San Francisco',
      job_type: 'full-time',
      salary_min: 100000,
      salary_max: 150000,
    },
    status: 'pending',
    applied_at: '2024-01-01T10:00:00Z',
    timeline: [],
  }

  it('should render job title', () => {
    render(<ApplicationCard application={mockApplication} />)
    expect(screen.getByText('Software Engineer')).toBeInTheDocument()
  })

  it('should render company name', () => {
    render(<ApplicationCard application={mockApplication} />)
    expect(screen.getByText('Tech Corp')).toBeInTheDocument()
  })

  it('should render location and job type', () => {
    render(<ApplicationCard application={mockApplication} />)
    expect(screen.getByText('San Francisco')).toBeInTheDocument()
    expect(screen.getByText('full-time')).toBeInTheDocument()
  })

  it('should render salary range', () => {
    render(<ApplicationCard application={mockApplication} />)
    expect(screen.getByText(/\$100,000/)).toBeInTheDocument()
  })

  it('should render status badge', () => {
    render(<ApplicationCard application={mockApplication} />)
    expect(screen.getByText('Pending')).toBeInTheDocument()
  })
})