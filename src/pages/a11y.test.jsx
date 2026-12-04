import { describe, it, expect, vi } from 'vitest'
import { render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { createElement } from 'react'
import { axe, toHaveNoViolations } from 'jest-axe'
import Landing from './Landing'
import Navbar from '../components/Navbar'

expect.extend(toHaveNoViolations)

vi.mock('../contexts/AuthContext', () => ({
  useAuth: () => ({ user: null, isCandidate: false, isEmployer: false }),
  AuthProvider: ({ children }) => children,
}))

vi.mock('../hooks/useDarkMode', () => ({
  default: () => [false, vi.fn()],
}))

vi.mock('../contexts/ToastContext', () => ({
  useToast: () => ({ toast: vi.fn() }),
  ToastProvider: ({ children }) => children,
}))

function renderWithProviders(ui) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return render(
    createElement(
      QueryClientProvider,
      { client: queryClient },
      createElement(MemoryRouter, null, ui),
    ),
  )
}

describe('Accessibility', () => {
  it('Landing page has no a11y violations', async () => {
    const { container } = renderWithProviders(<Landing />)
    const results = await axe(container)
    expect(results).toHaveNoViolations()
  })

  it('Navbar has no a11y violations', async () => {
    const { container } = renderWithProviders(<Navbar />)
    const results = await axe(container)
    expect(results).toHaveNoViolations()
  })
})
