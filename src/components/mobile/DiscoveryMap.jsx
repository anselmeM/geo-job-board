import { useState, useEffect } from 'react'
import { Loader } from 'lucide-react'
import {
  CARTO_DARK_TILE_ATTRIBUTION,
  CARTO_DARK_TILE_URL,
  MAP_FALLBACK_CENTER,
} from '../../lib/externalUrls'

export function DiscoveryMap({ jobs = [] }) {
  const [MapContainer, setMapContainer] = useState(null)
  const [loadError, setLoadError] = useState(false)

  useEffect(() => {
    let cancelled = false
    import('react-leaflet')
      .then((mod) => {
        if (!cancelled) setMapContainer(() => mod)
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
      <div className="w-full h-full bg-zinc-900 flex items-center justify-center px-4 text-center">
        <p className="text-zinc-400 text-sm">Map is unavailable right now.</p>
      </div>
    )
  }

  if (!MapContainer) {
    return (
      <div className="w-full h-full bg-zinc-900 flex items-center justify-center">
        <Loader className="w-8 h-8 text-emerald-500 animate-spin" />
      </div>
    )
  }

  const { MapContainer: MapEl, TileLayer, Marker, Popup } = MapContainer

  // Center on the first available job, falling back to the default city view.
  const center = jobs.length > 0 ? [jobs[0].lat, jobs[0].lng] : MAP_FALLBACK_CENTER

  return (
    <MapEl center={center} zoom={13} className="w-full h-full" zoomControl={false}>
      <TileLayer url={CARTO_DARK_TILE_URL} attribution={CARTO_DARK_TILE_ATTRIBUTION} />
      {jobs.map((job) => (
        <Marker key={job.id} position={[job.lat, job.lng]}>
          <Popup>
            <div className="text-center">
              <p className="font-semibold">{job.title}</p>
              <p className="text-sm text-gray-500">{job.company}</p>
              <p className="text-sm text-emerald-600">{job.salary}</p>
            </div>
          </Popup>
        </Marker>
      ))}
    </MapEl>
  )
}

export default DiscoveryMap
