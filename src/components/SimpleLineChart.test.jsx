import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import SimpleLineChart from './SimpleLineChart'

describe('SimpleLineChart', () => {
  it('renders nothing for empty data', () => {
    const { container } = render(<SimpleLineChart data={[]} />)
    expect(container.firstChild).toBeNull()
  })

  it('renders a bar per entry with a title tooltip', () => {
    render(
      <SimpleLineChart
        data={[
          { date: '2026-01-01', views: 10 },
          { date: '2026-01-02', views: 20 },
        ]}
      />,
    )
    expect(screen.getByTitle('2026-01-01: 10')).toBeInTheDocument()
    expect(screen.getByTitle('2026-01-02: 20')).toBeInTheDocument()
  })

  it('supports a custom dataKey and color', () => {
    render(
      <SimpleLineChart
        data={[{ date: 'd', applications: 3 }]}
        dataKey="applications"
        color="#FF0000"
      />,
    )
    const bar = screen.getByTitle('d: 3').firstChild
    expect(bar.style.backgroundColor).toBe('rgb(255, 0, 0)')
  })

  it('treats missing values as 0', () => {
    render(<SimpleLineChart data={[{ date: 'd' }]} />)
    expect(screen.getByTitle('d: 0')).toBeInTheDocument()
  })
})
