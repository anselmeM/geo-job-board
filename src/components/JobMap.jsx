import { useEffect, useRef } from 'react'
import { MapContainer, TileLayer, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet.markercluster'
import 'leaflet.markercluster/dist/MarkerCluster.css'
import 'leaflet.markercluster/dist/MarkerCluster.Default.css'

// Fix default marker icon
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
})

// Custom marker for jobs
const jobIcon = new L.Icon({
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
})

// Cluster group component
function MarkerClusterGroup({ jobs }) {
  const map = useMap()
  const clusterGroupRef = useRef(null)
  
  useEffect(() => {
    if (!map) return
    
    // Create or reuse cluster group
    if (!clusterGroupRef.current) {
      clusterGroupRef.current = L.markerClusterGroup({
        chunkedLoading: true,
        spiderfyOnMaxZoom: true,
        showCoverageOnHover: false,
        zoomToBoundsOnClick: true,
        maxClusterRadius: 50,
        iconCreateFunction: function(cluster) {
          const count = cluster.getChildCount()
          let size = 'small'
          if (count > 10) size = 'medium'
          if (count > 25) size = 'large'
          
          return L.divIcon({
            html: `<div class="cluster-icon cluster-${size}"><span>${count}</span></div>`,
            className: 'marker-cluster-custom',
            iconSize: L.point(40, 40)
          })
        }
      })
      map.addLayer(clusterGroupRef.current)
    }
    
    // Clear existing markers
    clusterGroupRef.current.clearLayers()
    
    // Add markers for each job
    jobs.forEach(job => {
      const marker = L.marker([Number(job.latitude), Number(job.longitude)], { icon: jobIcon })

      const popupNode = document.createElement('div')
      popupNode.className = 'min-w-48'

      const titleEl = document.createElement('h3')
      titleEl.className = 'font-semibold text-secondary-900'
      titleEl.textContent = job.title || ''

      const companyEl = document.createElement('p')
      companyEl.className = 'text-sm text-secondary-600'
      companyEl.textContent = job.company_name || ''

      const locationEl = document.createElement('p')
      locationEl.className = 'text-xs text-secondary-500 mt-1'
      locationEl.textContent = [job.location_city, job.location_state].filter(Boolean).join(', ')

      const linkEl = document.createElement('a')
      linkEl.className = 'text-sm text-primary-600 hover:text-primary-700 mt-2 inline-block'
      linkEl.href = `/jobs/${job.id}`
      linkEl.textContent = 'View Details'

      popupNode.appendChild(titleEl)
      popupNode.appendChild(companyEl)
      popupNode.appendChild(locationEl)
      popupNode.appendChild(linkEl)

      marker.bindPopup(popupNode)
      clusterGroupRef.current.addLayer(marker)
    })
    
    // Cleanup on unmount
    return () => {
      if (clusterGroupRef.current && map) {
        map.removeLayer(clusterGroupRef.current)
        clusterGroupRef.current = null
      }
    }
  }, [map, jobs])
  
  return null
}

// Component to fit bounds
function FitBounds({ jobs }) {
  const map = useMap()
  
  useEffect(() => {
    const validJobs = jobs.filter(j => j.latitude != null && j.longitude != null)
    if (validJobs.length === 0) return

    const bounds = L.latLngBounds(
      validJobs.map(j => [Number(j.latitude), Number(j.longitude)])
    )
    map.fitBounds(bounds, { padding: [50, 50] })
  }, [jobs, map])
  
  return null
}

export default function JobMap({ jobs = [] }) {
  const jobsWithCoords = jobs.filter(j => j.latitude != null && j.longitude != null)
  
  // Default center (US)
  const defaultCenter = [39.8283, -98.5795]
  const defaultZoom = 4
  
  if (jobsWithCoords.length === 0) {
    return (
      <div className="bg-secondary-100 rounded-xl h-96 flex items-center justify-center">
        <div className="text-center p-6">
          <p className="text-secondary-500">No jobs with location data</p>
          <p className="text-sm text-secondary-400 mt-1">Jobs with addresses will appear on the map</p>
        </div>
      </div>
    )
  }
  
  return (
    <div className="rounded-xl overflow-hidden border border-secondary-200 h-96">
      <MapContainer
        center={defaultCenter}
        zoom={defaultZoom}
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <FitBounds jobs={jobsWithCoords} />
        <MarkerClusterGroup jobs={jobsWithCoords} />
      </MapContainer>
      
    </div>
  )
}
