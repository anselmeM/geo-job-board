import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import JobCard from './JobCard'

const baseJob = {
  id: 'job-1',
  title: 'GIS Analyst',
  company_name: 'GeoCorp',
  job_type: 'full-time',
  location_city: 'Denver',
  location_state: 'CO',
  salary_min: 80000,
  salary_max: 120000,
  salary_currency: 'USD',
  application_deadline: '2026-12-31',
}

function renderCard(job = baseJob) {
  return render(
    <MemoryRouter>
      <JobCard job={job} />
    </MemoryRouter>,
  )
}

describe('JobCard', () => {
  it('renders title, company, and links to job detail', () => {
    renderCard()
    expect(screen.getByText('GIS Analyst')).toBeInTheDocument()
    expect(screen.getByText('GeoCorp')).toBeInTheDocument()
    const link = screen.getByRole('link')
    expect(link).toHaveAttribute('href', '/jobs/job-1')
  })

  it('shows salary when present', () => {
    renderCard()
    expect(screen.getByText(/80,000/)).toBeInTheDocument()
  })

  it('shows deadline when present', () => {
    renderCard()
    expect(screen.getByText(/Due/)).toBeInTheDocument()
  })

  it('renders remote badge for remote jobs', () => {
    renderCard({ ...baseJob, job_type: 'remote', location_city: null })
    expect(screen.getByText('Remote')).toBeInTheDocument()
  })

  it('renders On Site label for on-site jobs', () => {
    renderCard({ ...baseJob, job_type: 'on-site' })
    expect(screen.getByText('On Site')).toBeInTheDocument()
  })

  it('does not show salary when absent', () => {
    renderCard({ ...baseJob, salary_min: null, salary_max: null })
    expect(screen.queryByText(/USD/)).not.toBeInTheDocument()
  })
})
