import { useState, useEffect } from 'react'
import { Loader } from 'lucide-react'
import { OSM_TILE_ATTRIBUTION, OSM_TILE_URL, MAP_FALLBACK_CENTER } from '../../lib/externalUrls'

export function DiscoveryMap({ jobs = [] }) {
  const [mapApi, setMapApi] = useState(null)
  const [loadError, setLoadError] = useState(false)

  useEffect(() => {
    let cancelled = false
    Promise.all([import('react-leaflet'), import('leaflet')])
      .then(([mod, leaflet]) => {
        if (cancelled) return
        // Default Leaflet marker images break under our bundle layout, so use
        // a CSS-drawn pin (see `.mobile-map-pin` in index.css).
        const L = leaflet.default || leaflet
        const icon = L.divIcon({
          className: 'mobile-map-pin',
          html: '<span></span>',
          iconSize: [18, 18],
          iconAnchor: [9, 9],
          popupAnchor: [0, -10],
        })
        setMapApi({ ...mod, icon })
      })
      .catch((err) => {
        // Without this the component spins forever if the chunk fails to load.
        console.error('Failed to load map:', err)
        if (!cancelled) setLoadError(true)
      })
    return () => {
      cancelled = true
    }
  }, [])

  if (loadError) {
    return (
      <div className="w-full h-full bg-secondary-900 flex items-center justify-center px-4 text-center">
        <p className="text-secondary-400 text-sm">Map is unavailable right now.</p>
      </div>
    )
  }

  if (!mapApi?.MapContainer) {
    return (
      <div className="w-full h-full bg-secondary-900 flex items-center justify-center">
        <Loader className="w-8 h-8 text-primary-500 animate-spin" />
      </div>
    )
  }

  const { MapContainer: MapEl, TileLayer, Marker, Popup, icon } = mapApi

  // Center on the first available job, falling back to the default city view.
  const center = jobs.length > 0 ? [jobs[0].lat, jobs[0].lng] : MAP_FALLBACK_CENTER

  return (
    <MapEl center={center} zoom={13} className="w-full h-full" zoomControl={false}>
      <TileLayer url={OSM_TILE_URL} attribution={OSM_TILE_ATTRIBUTION} className="dark-map-tiles" />
      {jobs.map((job) => (
        <Marker key={job.id} position={[job.lat, job.lng]} icon={icon}>
          <Popup>
            <div className="text-center">
              <p className="font-semibold">{job.title}</p>
              <p className="text-sm text-gray-500">{job.company}</p>
              <p className="text-sm text-primary-700">{job.salary}</p>
            </div>
          </Popup>
        </Marker>
      ))}
    </MapEl>
  )
}

export default DiscoveryMap
