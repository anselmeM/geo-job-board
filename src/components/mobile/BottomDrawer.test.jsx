import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import BottomDrawer from './BottomDrawer'

function createTouchEvent(type, clientY) {
  return {
    touches: [{ clientY }],
    preventDefault: vi.fn(),
  }
}

describe('BottomDrawer', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders the title', () => {
    render(
      <BottomDrawer isOpen title="Nearby Jobs">
        <p>Drawer content</p>
      </BottomDrawer>,
    )
    expect(screen.getByText('Nearby Jobs')).toBeInTheDocument()
  })

  it('renders children inside the drawer', () => {
    render(
      <BottomDrawer isOpen title="Jobs">
        <p>Drawer content</p>
      </BottomDrawer>,
    )
    expect(screen.getByText('Drawer content')).toBeInTheDocument()
  })

  it('starts in the "min" state', () => {
    render(
      <BottomDrawer isOpen title="Jobs">
        <p>Content</p>
      </BottomDrawer>,
    )
    expect(screen.getByText('min')).toBeInTheDocument()
  })

  it('cycles state when the drag handle is clicked: min → mid → max → min', async () => {
    const user = userEvent.setup()
    render(
      <BottomDrawer isOpen title="Jobs">
        <p>Content</p>
      </BottomDrawer>,
    )
    const handle = screen.getByText('min').parentElement.previousElementSibling

    await user.click(handle)
    expect(screen.getByText('mid')).toBeInTheDocument()

    await user.click(handle)
    expect(screen.getByText('max')).toBeInTheDocument()

    await user.click(handle)
    expect(screen.getByText('min')).toBeInTheDocument()
  })

  it('moves to a higher state on an upward swipe (negative deltaY)', () => {
    render(
      <BottomDrawer isOpen title="Jobs">
        <p>Content</p>
      </BottomDrawer>,
    )
    const drawer = screen.getByText('min').closest('.fixed')

    fireEvent.touchStart(drawer, createTouchEvent('touchstart', 200))
    fireEvent.touchMove(drawer, createTouchEvent('touchmove', 100))
    fireEvent.touchEnd(drawer, { touches: [] })

    expect(screen.getByText('mid')).toBeInTheDocument()
  })

  it('moves to a lower state on a downward swipe (positive deltaY)', () => {
    render(
      <BottomDrawer isOpen title="Jobs">
        <p>Content</p>
      </BottomDrawer>,
    )
    const drawer = screen.getByText('min').closest('.fixed')

    // Bump state up to mid first
    fireEvent.touchStart(drawer, createTouchEvent('touchstart', 200))
    fireEvent.touchMove(drawer, createTouchEvent('touchmove', 100))
    fireEvent.touchEnd(drawer, { touches: [] })
    expect(screen.getByText('mid')).toBeInTheDocument()

    // Now swipe down
    fireEvent.touchStart(drawer, createTouchEvent('touchstart', 100))
    fireEvent.touchMove(drawer, createTouchEvent('touchmove', 200))
    fireEvent.touchEnd(drawer, { touches: [] })
    expect(screen.getByText('min')).toBeInTheDocument()
  })

  it('does not change state on small swipes (under threshold)', () => {
    render(
      <BottomDrawer isOpen title="Jobs">
        <p>Content</p>
      </BottomDrawer>,
    )
    const drawer = screen.getByText('min').closest('.fixed')

    fireEvent.touchStart(drawer, createTouchEvent('touchstart', 200))
    fireEvent.touchMove(drawer, createTouchEvent('touchmove', 180))
    fireEvent.touchEnd(drawer, { touches: [] })

    expect(screen.getByText('min')).toBeInTheDocument()
  })

  it('applies translate-y-full when closed', () => {
    const { container } = render(
      <BottomDrawer isOpen={false} title="Jobs">
        <p>Content</p>
      </BottomDrawer>,
    )
    const drawer = container.querySelector('.fixed.bottom-0')
    expect(drawer.className).toContain('translate-y-full')
  })

  it('applies translate-y-0 when open', () => {
    const { container } = render(
      <BottomDrawer isOpen title="Jobs">
        <p>Content</p>
      </BottomDrawer>,
    )
    const drawer = container.querySelector('.fixed.bottom-0')
    expect(drawer.className).toContain('translate-y-0')
  })

  it('displays the state label in uppercase', () => {
    render(
      <BottomDrawer isOpen title="Jobs">
        <p>Content</p>
      </BottomDrawer>,
    )
    const label = screen.getByText('min')
    expect(label.className).toContain('uppercase')
  })
})
