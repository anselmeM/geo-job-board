import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/react'
import { JobCardSkeleton, JobListSkeleton, StatCardSkeleton, DashboardSkeleton } from './Skeletons'

describe('Skeletons', () => {
  it('renders JobCardSkeleton with the pulse animation', () => {
    const { container } = render(<JobCardSkeleton />)
    expect(container.querySelector('.animate-pulse')).toBeInTheDocument()
  })

  it('renders the requested number of job cards', () => {
    const { container } = render(<JobListSkeleton count={3} />)
    expect(container.querySelectorAll('.animate-pulse')).toHaveLength(3)
  })

  it('defaults to 5 job cards', () => {
    const { container } = render(<JobListSkeleton />)
    expect(container.querySelectorAll('.animate-pulse')).toHaveLength(5)
  })

  it('renders StatCardSkeleton', () => {
    const { container } = render(<StatCardSkeleton />)
    expect(container.querySelector('.animate-pulse')).toBeInTheDocument()
  })

  it('renders DashboardSkeleton with stats and job cards', () => {
    const { container } = render(<DashboardSkeleton />)
    // Root + 3 stat cards + 3 job cards
    expect(container.querySelectorAll('.animate-pulse')).toHaveLength(7)
  })
})
