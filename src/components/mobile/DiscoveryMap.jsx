import { useState, useEffect } from 'react'
import { Loader } from 'lucide-react'

export function DiscoveryMap() {
  const [MapContainer, setMapContainer] = useState(null)
  const [jobs] = useState([
    { id: 1, title: 'Frontend Developer', company: 'TechCorp', lat: 40.7128, lng: -74.006, salary: '$80k-120k' },
    { id: 2, title: 'UX Designer', company: 'DesignHub', lat: 40.7282, lng: -73.9942, salary: '$70k-100k' },
    { id: 3, title: 'Backend Engineer', company: 'DataSys', lat: 40.7589, lng: -73.9851, salary: '$90k-130k' },
    { id: 4, title: 'Product Manager', company: 'InnovateCo', lat: 40.7484, lng: -73.9857, salary: '$100k-150k' },
    { id: 5, title: 'DevOps Engineer', company: 'CloudTech', lat: 40.7061, lng: -74.0089, salary: '$95k-140k' },
  ])

  useEffect(() => {
    import('react-leaflet').then((mod) => {
      setMapContainer(() => mod)
    })
  }, [])

  if (!MapContainer) {
    return (
      <div className="w-full h-full bg-zinc-900 flex items-center justify-center">
        <Loader className="w-8 h-8 text-emerald-500 animate-spin" />
      </div>
    )
  }

  const { MapContainer: MapEl, TileLayer, Marker, Popup } = MapContainer

  return (
    <MapEl
      center={[40.7128, -74.006]}
      zoom={13}
      className="w-full h-full"
      zoomControl={false}
    >
      <TileLayer
        url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
      />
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
