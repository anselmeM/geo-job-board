import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'

// Mock leaflet so we don't need actual map DOM
const mockMarkerBindPopup = vi.fn()
const mockMarker = vi.fn(() => ({ bindPopup: mockMarkerBindPopup }))
const mockClearLayers = vi.fn()
const mockAddLayer = vi.fn()
const mockClusterGroup = vi.fn(() => ({
  clearLayers: mockClearLayers,
  addLayer: mockAddLayer,
}))
const mockFitBounds = vi.fn()
const mockLatLngBounds = vi.fn(() => ({}))

vi.mock('leaflet', () => ({
  default: {
    Icon: Object.assign(vi.fn(), {
      Default: { mergeOptions: vi.fn(), prototype: {} },
    }),
    marker: (...args) => mockMarker(...args),
    markerClusterGroup: (...args) => mockClusterGroup(...args),
    latLngBounds: (...args) => mockLatLngBounds(...args),
  },
}))

vi.mock('leaflet.markercluster', () => ({}))

vi.mock('react-leaflet', () => ({
  MapContainer: ({ children }) => <div data-testid="map">{children}</div>,
  TileLayer: () => <div data-testid="tile-layer" />,
  useMap: () => ({ fitBounds: mockFitBounds, addLayer: vi.fn(), removeLayer: vi.fn() }),
}))

import JobMap from './JobMap'

describe('JobMap', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('shows the empty state when no jobs have coordinates', () => {
    render(<JobMap jobs={[{ id: '1', latitude: null, longitude: null }]} />)
    expect(screen.getByText('No jobs with location data')).toBeInTheDocument()
    expect(screen.getByText(/Jobs with addresses will appear on the map/)).toBeInTheDocument()
  })

  it('shows the empty state when given no jobs at all', () => {
    render(<JobMap jobs={[]} />)
    expect(screen.getByText('No jobs with location data')).toBeInTheDocument()
  })

  it('renders a map when at least one job has coordinates', () => {
    const jobs = [
      { id: '1', title: 'Engineer', company_name: 'Acme', latitude: 40.7, longitude: -74 },
    ]
    render(<JobMap jobs={jobs} />)
    expect(screen.getByTestId('map')).toBeInTheDocument()
  })

  it('filters out jobs without coordinates before rendering markers', () => {
    const jobs = [
      { id: '1', title: 'Good Job', latitude: 40.7, longitude: -74, company_name: 'A' },
      { id: '2', title: 'No Coords', latitude: null, longitude: null, company_name: 'B' },
    ]
    render(<JobMap jobs={jobs} />)
    // Only one marker should be created (the one with coords)
    expect(mockMarker).toHaveBeenCalledTimes(1)
    expect(mockMarker).toHaveBeenCalledWith(
      [40.7, -74],
      expect.any(Object)
    )
  })

  it('uses textContent (not innerHTML) for user-controlled popup fields to prevent XSS', () => {
    const xssPayload = '<script>alert("xss")</script>'
    const jobs = [
      {
        id: '1',
        title: xssPayload,
        company_name: xssPayload,
        location_city: xssPayload,
        location_state: 'CA',
        latitude: 40.7,
        longitude: -74,
      },
    ]
    render(<JobMap jobs={jobs} />)

    // Get the popup DOM node passed to bindPopup
    expect(mockMarkerBindPopup).toHaveBeenCalledTimes(1)
    const popupNode = mockMarkerBindPopup.mock.calls[0][0]
    expect(popupNode).toBeInstanceOf(HTMLElement)

    // textContent should contain the raw payload as text, NOT as a script tag
    expect(popupNode.textContent).toContain(xssPayload)
    // The popup should not contain a real <script> element
    expect(popupNode.querySelector('script')).toBeNull()
  })

  it('formats the popup link with the job id', () => {
    const jobs = [
      { id: 'abc-123', title: 'X', company_name: 'Y', latitude: 1, longitude: 2 },
    ]
    render(<JobMap jobs={jobs} />)
    const popupNode = mockMarkerBindPopup.mock.calls[0][0]
    const link = popupNode.querySelector('a')
    expect(link).not.toBeNull()
    expect(link.getAttribute('href')).toBe('/jobs/abc-123')
    expect(link.textContent).toBe('View Details')
  })

  it('joins city and state in the popup location with a comma', () => {
    const jobs = [
      {
        id: '1',
        title: 'X',
        company_name: 'Y',
        location_city: 'New York',
        location_state: 'NY',
        latitude: 1,
        longitude: 2,
      },
    ]
    render(<JobMap jobs={jobs} />)
    const popupNode = mockMarkerBindPopup.mock.calls[0][0]
    expect(popupNode.textContent).toContain('New York, NY')
  })

  it('omits state when not present', () => {
    const jobs = [
      {
        id: '1',
        title: 'X',
        company_name: 'Y',
        location_city: 'Paris',
        location_state: null,
        latitude: 1,
        longitude: 2,
      },
    ]
    render(<JobMap jobs={jobs} />)
    const popupNode = mockMarkerBindPopup.mock.calls[0][0]
    expect(popupNode.textContent).toContain('Paris')
    expect(popupNode.textContent).not.toContain('null')
  })
})
