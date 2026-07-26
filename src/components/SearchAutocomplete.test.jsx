import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import SearchAutocomplete from '../components/SearchAutocomplete'

const mockSearchService = vi.hoisted(() => ({
  getSuggestions: vi.fn(),
}))

vi.mock('../services/searchService', () => ({
  searchService: mockSearchService,
  default: mockSearchService,
}))

import { searchService } from '../services/searchService'

describe('SearchAutocomplete', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    searchService.getSuggestions.mockResolvedValue([])
  })

  it('should render input field', () => {
    render(
      <SearchAutocomplete
        value=""
        onChange={() => {}}
        onSelect={() => {}}
      />
    )
    expect(screen.getByPlaceholderText(/Search jobs/)).toBeInTheDocument()
  })

  it('should call onChange when typing', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()

    render(
      <SearchAutocomplete
        value="React"
        onChange={onChange}
        onSelect={() => {}}
      />
    )

    const input = screen.getByPlaceholderText(/Search jobs/)
    await user.clear(input)
    await user.type(input, 'React')

    expect(onChange).toHaveBeenCalled()
  })

  it('should debounce suggestions fetch', async () => {
    searchService.getSuggestions.mockResolvedValue(['React Developer', 'React Native'])

    const { rerender } = render(
      <SearchAutocomplete
        value=""
        onChange={() => {}}
        onSelect={() => {}}
      />
    )

    rerender(
      <SearchAutocomplete
        value="React"
        onChange={() => {}}
        onSelect={() => {}}
      />
    )

    await waitFor(() => {
      expect(searchService.getSuggestions).toHaveBeenCalledWith('React')
    }, { timeout: 2000 })
  })

  it('should display suggestions when available', async () => {
    searchService.getSuggestions.mockResolvedValue(['React Developer', 'React Native'])

    render(
      <SearchAutocomplete
        value="React"
        onChange={() => {}}
        onSelect={() => {}}
      />
    )

    await waitFor(() => {
      expect(screen.getByText('React Developer')).toBeInTheDocument()
      expect(screen.getByText('React Native')).toBeInTheDocument()
    }, { timeout: 2000 })
  })

  it('should call onSelect when suggestion clicked', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    searchService.getSuggestions.mockResolvedValue(['React Developer'])

    render(
      <SearchAutocomplete
        value="React"
        onChange={() => {}}
        onSelect={onSelect}
      />
    )

    await waitFor(() => {
      expect(screen.getByText('React Developer')).toBeInTheDocument()
    }, { timeout: 2000 })

    await user.click(screen.getByText('React Developer'))

    expect(onSelect).toHaveBeenCalledWith('React Developer')
  })

  it('should not show suggestions for short input', async () => {
    const user = userEvent.setup()

    render(
      <SearchAutocomplete
        value=""
        onChange={() => {}}
        onSelect={() => {}}
      />
    )

    const input = screen.getByPlaceholderText(/Search jobs/)
    await user.type(input, 'R')

    expect(searchService.getSuggestions).not.toHaveBeenCalled()
  })

  it('should hide suggestions when clicking outside', async () => {
    const user = userEvent.setup()
    searchService.getSuggestions.mockResolvedValue(['React Developer'])

    render(
      <SearchAutocomplete
        value="React"
        onChange={() => {}}
        onSelect={() => {}}
      />
    )

    await waitFor(() => {
      expect(screen.getByText('React Developer')).toBeInTheDocument()
    }, { timeout: 2000 })

    await user.click(document.body)

    expect(screen.queryByText('React Developer')).not.toBeInTheDocument()
  })
})
