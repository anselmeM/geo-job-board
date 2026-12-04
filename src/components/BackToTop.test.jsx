import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import BackToTop from './BackToTop'

describe('BackToTop', () => {
  beforeEach(() => {
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  function setScrollY(value) {
    Object.defineProperty(window, 'scrollY', { value, configurable: true })
  }

  it('is hidden when the page is near the top', () => {
    setScrollY(0)
    render(<BackToTop />)
    expect(screen.queryByRole('button', { name: 'Back to top' })).not.toBeInTheDocument()
  })

  it('appears once scrolled past 400px', () => {
    setScrollY(0)
    render(<BackToTop />)
    expect(screen.queryByRole('button')).not.toBeInTheDocument()

    setScrollY(401)
    fireEvent.scroll(window)
    expect(screen.getByRole('button', { name: 'Back to top' })).toBeInTheDocument()

    setScrollY(100)
    fireEvent.scroll(window)
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('scrolls back to the top on click', () => {
    setScrollY(500)
    render(<BackToTop />)
    fireEvent.scroll(window)
    expect(screen.getByRole('button', { name: 'Back to top' })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Back to top' }))
    expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' })
  })

  it('removes its scroll listener on unmount', () => {
    const removeSpy = vi.spyOn(window, 'removeEventListener')
    const { unmount } = render(<BackToTop />)
    unmount()
    expect(removeSpy).toHaveBeenCalledWith('scroll', expect.any(Function))
  })
})
