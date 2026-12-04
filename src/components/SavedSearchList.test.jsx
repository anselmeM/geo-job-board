import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import SavedSearchList from './SavedSearchList'

const searches = [
  {
    id: '1',
    name: 'Remote React Jobs',
    search_query: { query: 'React', jobType: 'remote' },
    created_at: '2026-03-20T10:00:00Z',
  },
  {
    id: '2',
    name: 'Designer NYC',
    search_query: { query: 'Designer', locationCity: 'New York' },
    created_at: '2026-03-15T08:00:00Z',
  },
]

describe('SavedSearchList', () => {
  it('returns null when searches is undefined', () => {
    const { container } = render(
      <MemoryRouter>
        <SavedSearchList />
      </MemoryRouter>,
    )
    expect(container.firstChild).toBeNull()
  })

  it('returns null when searches is an empty array', () => {
    const { container } = render(
      <MemoryRouter>
        <SavedSearchList searches={[]} />
      </MemoryRouter>,
    )
    expect(container.firstChild).toBeNull()
  })

  it('renders the Saved Searches heading', () => {
    render(
      <MemoryRouter>
        <SavedSearchList searches={searches} />
      </MemoryRouter>,
    )
    expect(screen.getByText('Saved Searches')).toBeInTheDocument()
  })

  it('renders each search name', () => {
    render(
      <MemoryRouter>
        <SavedSearchList searches={searches} />
      </MemoryRouter>,
    )
    expect(screen.getByText('Remote React Jobs')).toBeInTheDocument()
    expect(screen.getByText('Designer NYC')).toBeInTheDocument()
  })

  it('renders the date for each search', () => {
    const { container } = render(
      <MemoryRouter>
        <SavedSearchList searches={searches} />
      </MemoryRouter>,
    )
    // Two clock icons should be rendered (one per search)
    const clockIcons = container.querySelectorAll('svg')
    expect(clockIcons.length).toBeGreaterThanOrEqual(2)
  })

  it('renders Run and Delete buttons for each search via their title attributes', () => {
    render(
      <MemoryRouter>
        <SavedSearchList searches={searches} />
      </MemoryRouter>,
    )
    expect(screen.getAllByTitle('Run search').length).toBe(2)
    expect(screen.getAllByTitle('Delete search').length).toBe(2)
  })

  it('calls onRun with the full search object when the Run button is clicked', async () => {
    const user = userEvent.setup()
    const onRun = vi.fn()
    render(
      <MemoryRouter>
        <SavedSearchList searches={searches} onRun={onRun} />
      </MemoryRouter>,
    )

    const runButtons = screen.getAllByTitle('Run search')
    await user.click(runButtons[0])
    expect(onRun).toHaveBeenCalledWith(searches[0])
  })

  it('calls onDelete with the search id when the Delete button is clicked', async () => {
    const user = userEvent.setup()
    const onDelete = vi.fn()
    render(
      <MemoryRouter>
        <SavedSearchList searches={searches} onDelete={onDelete} />
      </MemoryRouter>,
    )

    const deleteButtons = screen.getAllByTitle('Delete search')
    await user.click(deleteButtons[1])
    expect(onDelete).toHaveBeenCalledWith('2')
  })

  it('handles a single search item', () => {
    render(
      <MemoryRouter>
        <SavedSearchList searches={[searches[0]]} />
      </MemoryRouter>,
    )
    expect(screen.getByText('Remote React Jobs')).toBeInTheDocument()
  })
})
