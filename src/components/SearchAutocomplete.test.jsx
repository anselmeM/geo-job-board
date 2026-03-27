import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor, act } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import SearchAutocomplete from '../components/SearchAutocomplete'

// Mock the searchService
vi.mock('../services/searchService', () => ({
  searchService: {
    getSuggestions: vi.fn(),
  },
}))

import { searchService } from '../services/searchService'

describe('SearchAutocomplete', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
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
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    const onChange = vi.fn()

    render(
      <SearchAutocomplete
        value=""
        onChange={onChange}
        onSelect={() => {}}
      />
    )

    const input = screen.getByPlaceholderText(/Search jobs/)
    await user.type(input, 'React')

    expect(onChange).toHaveBeenCalledWith('React')
  })

  it('should debounce suggestions fetch', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    searchService.getSuggestions.mockResolvedValue(['React Developer', 'React Native'])

    render(
      <SearchAutocomplete
        value=""
        onChange={() => {}}
        onSelect={() => {}}
      />
    )

    const input = screen.getByPlaceholderText(/Search jobs/)
    await user.type(input, 'React')

    // Before debounce - should not have called yet
    expect(searchService.getSuggestions).not.toHaveBeenCalled()

    // Advance timer past 300ms debounce
    await act(async () => {
      vi.advanceTimersByTime(300)
    })

    // After debounce - should have been called
    expect(searchService.getSuggestions).toHaveBeenCalledWith('React')
  })

  it('should display suggestions when available', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    searchService.getSuggestions.mockResolvedValue(['React Developer', 'React Native'])

    render(
      <SearchAutocomplete
        value="React"
        onChange={() => {}}
        onSelect={() => {}}
      />
    )

    await act(async () => {
      vi.advanceTimersByTime(300)
    })

    await waitFor(() => {
      expect(screen.getByText('React Developer')).toBeInTheDocument()
      expect(screen.getByText('React Native')).toBeInTheDocument()
    })
  })

  it('should call onSelect when suggestion clicked', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    const onSelect = vi.fn()
    searchService.getSuggestions.mockResolvedValue(['React Developer'])

    render(
      <SearchAutocomplete
        value="React"
        onChange={() => {}}
        onSelect={onSelect}
      />
    )

    await act(async () => {
      vi.advanceTimersByTime(300)
    })

    await waitFor(() => {
      screen.getByText('React Developer').click()
    })

    expect(onSelect).toHaveBeenCalledWith('React Developer')
  })

  it('should not show suggestions for short input', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })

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
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    searchService.getSuggestions.mockResolvedValue(['React Developer'])

    render(
      <SearchAutocomplete
        value="React"
        onChange={() => {}}
        onSelect={() => {}}
      />
    )

    await act(async () => {
      vi.advanceTimersByTime(300)
    })

    await waitFor(() => {
      expect(screen.getByText('React Developer')).toBeInTheDocument()
    })

    // Click outside
    await user.click(document.body)

    // Suggestions should be hidden (no longer in document)
    expect(screen.queryByText('React Developer')).not.toBeInTheDocument()
  })
})