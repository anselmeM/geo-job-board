import { describe, it, expect, vi } from 'vitest'
import { render, screen, waitFor, act } from '@testing-library/react'

describe('DiscoveryMap', () => {
  beforeEach(() => {
    vi.resetModules()
  })

  it('renders a loading spinner when react-leaflet has not resolved yet', async () => {
    // Mock with no MapContainer - simulates dynamic import returning empty
    vi.doMock('react-leaflet', () => ({}))
    const { DiscoveryMap } = await import('./DiscoveryMap')

    const { container } = render(<DiscoveryMap />)
    expect(container.querySelector('.animate-spin')).toBeInTheDocument()
  })

  it('renders the map content when react-leaflet is available', async () => {
    vi.doMock('react-leaflet', () => ({
      MapContainer: ({ children }) => <div data-testid="map">{children}</div>,
      TileLayer: () => null,
      Marker: ({ children }) => <div>{children}</div>,
      Popup: ({ children }) => <div>{children}</div>,
    }))
    const { DiscoveryMap } = await import('./DiscoveryMap')

    await act(async () => {
      render(<DiscoveryMap />)
    })
    await waitFor(() => {
      expect(screen.getByTestId('map')).toBeInTheDocument()
    })
  })

  it('displays hardcoded job titles, companies, and salaries in popups', async () => {
    vi.doMock('react-leaflet', () => ({
      MapContainer: ({ children }) => <div data-testid="map">{children}</div>,
      TileLayer: () => null,
      Marker: ({ children }) => <div>{children}</div>,
      Popup: ({ children }) => <div>{children}</div>,
    }))
    const { DiscoveryMap } = await import('./DiscoveryMap')

    await act(async () => {
      render(<DiscoveryMap />)
    })
    await waitFor(() => {
      expect(screen.getByText('Frontend Developer')).toBeInTheDocument()
      expect(screen.getByText('TechCorp')).toBeInTheDocument()
      expect(screen.getByText('$80k-120k')).toBeInTheDocument()
      expect(screen.getByText('Backend Engineer')).toBeInTheDocument()
      expect(screen.getByText('DataSys')).toBeInTheDocument()
    })
  })

  it('shows all 5 hardcoded job entries', async () => {
    vi.doMock('react-leaflet', () => ({
      MapContainer: ({ children }) => <div data-testid="map">{children}</div>,
      TileLayer: () => null,
      Marker: ({ children }) => <div>{children}</div>,
      Popup: ({ children }) => <div>{children}</div>,
    }))
    const { DiscoveryMap } = await import('./DiscoveryMap')

    await act(async () => {
      render(<DiscoveryMap />)
    })
    await waitFor(() => {
      const titles = screen.getAllByText(/Developer|Designer|Engineer|Manager/)
      expect(titles.length).toBe(5)
    })
  })

  it('uses dark basemap tiles for the mobile theme', async () => {
    vi.doMock('react-leaflet', () => ({
      MapContainer: ({ children }) => <div data-testid="map">{children}</div>,
      TileLayer: ({ url }) => <div data-testid="tile-url">{url}</div>,
      Marker: () => null,
      Popup: () => null,
    }))
    const { DiscoveryMap } = await import('./DiscoveryMap')

    await act(async () => {
      render(<DiscoveryMap />)
    })
    await waitFor(() => {
      const tileUrl = screen.getByTestId('tile-url')
      expect(tileUrl.textContent).toContain('cartocdn.com/dark_all')
    })
  })
})
