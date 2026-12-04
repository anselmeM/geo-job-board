import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, act, fireEvent } from '@testing-library/react'
import { ToastProvider, useToast } from './ToastContext'

function Probe() {
  const { toast } = useToast()
  return (
    <div>
      <button onClick={() => toast('saved')}>info</button>
      <button onClick={() => toast.success('done')}>success</button>
      <button onClick={() => toast.error('bad')}>error</button>
    </div>
  )
}

describe('ToastContext', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('throws nothing and renders children without toasts', () => {
    render(
      <ToastProvider>
        <p>child</p>
      </ToastProvider>,
    )
    expect(screen.getByText('child')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('shows an info toast and removes it after the default duration', () => {
    vi.useFakeTimers()
    render(
      <ToastProvider>
        <Probe />
      </ToastProvider>,
    )

    fireEvent.click(screen.getByText('info'))
    expect(screen.getByText('saved')).toBeInTheDocument()

    act(() => {
      vi.advanceTimersByTime(4000)
    })
    expect(screen.queryByText('saved')).not.toBeInTheDocument()
  })

  it('keeps error toasts around longer (6s) than success toasts', () => {
    vi.useFakeTimers()
    render(
      <ToastProvider>
        <Probe />
      </ToastProvider>,
    )

    fireEvent.click(screen.getByText('error'))
    fireEvent.click(screen.getByText('success'))

    act(() => {
      vi.advanceTimersByTime(4000)
    })
    expect(screen.queryByText('done')).not.toBeInTheDocument()
    expect(screen.getByText('bad')).toBeInTheDocument()

    act(() => {
      vi.advanceTimersByTime(2000)
    })
    expect(screen.queryByText('bad')).not.toBeInTheDocument()
  })

  it('dismisses a toast when clicked', () => {
    render(
      <ToastProvider>
        <Probe />
      </ToastProvider>,
    )

    fireEvent.click(screen.getByText('info'))
    const toastEl = screen.getByText('saved')
    fireEvent.click(toastEl)
    expect(screen.queryByText('saved')).not.toBeInTheDocument()
  })
})
