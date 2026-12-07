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

  it('displays provided job titles, companies, and salaries in popups', async () => {
    vi.doMock('react-leaflet', () => ({
      MapContainer: ({ children }) => <div data-testid="map">{children}</div>,
      TileLayer: () => null,
      Marker: ({ children }) => <div>{children}</div>,
      Popup: ({ children }) => <div>{children}</div>,
    }))
    const { DiscoveryMap } = await import('./DiscoveryMap')

    await act(async () => {
      render(
        <DiscoveryMap
          jobs={[
            {
              id: 1,
              title: 'Frontend Developer',
              company: 'TechCorp',
              lat: 40.7128,
              lng: -74.006,
              salary: '$80k-120k',
            },
            {
              id: 3,
              title: 'Backend Engineer',
              company: 'DataSys',
              lat: 40.7589,
              lng: -73.9851,
              salary: '$90k-130k',
            },
          ]}
        />,
      )
    })
    await waitFor(() => {
      expect(screen.getByText('Frontend Developer')).toBeInTheDocument()
      expect(screen.getByText('TechCorp')).toBeInTheDocument()
      expect(screen.getByText('$80k-120k')).toBeInTheDocument()
      expect(screen.getByText('Backend Engineer')).toBeInTheDocument()
      expect(screen.getByText('DataSys')).toBeInTheDocument()
    })
  })

  it('renders one marker per provided job', async () => {
    vi.doMock('react-leaflet', () => ({
      MapContainer: ({ children }) => <div data-testid="map">{children}</div>,
      TileLayer: () => null,
      Marker: ({ children }) => <div>{children}</div>,
      Popup: ({ children }) => <div>{children}</div>,
    }))
    const { DiscoveryMap } = await import('./DiscoveryMap')

    const jobs = [
      { id: 1, title: 'Frontend Developer', company: 'A', lat: 1, lng: 2, salary: '$1' },
      { id: 2, title: 'UX Designer', company: 'B', lat: 1, lng: 2, salary: '$2' },
      { id: 3, title: 'Backend Engineer', company: 'C', lat: 1, lng: 2, salary: '$3' },
      { id: 4, title: 'Product Manager', company: 'D', lat: 1, lng: 2, salary: '$4' },
      { id: 5, title: 'DevOps Engineer', company: 'E', lat: 1, lng: 2, salary: '$5' },
    ]

    await act(async () => {
      render(<DiscoveryMap jobs={jobs} />)
    })
    await waitFor(() => {
      const titles = screen.getAllByText(/Developer|Designer|Engineer|Manager/)
      expect(titles.length).toBe(5)
    })
  })

  it('uses keyless OpenStreetMap tiles for the mobile map', async () => {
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
      expect(tileUrl.textContent).toContain('tile.openstreetmap.org')
    })
  })
})
