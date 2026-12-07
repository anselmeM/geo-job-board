/**
 * External service URLs and their tuning constants — single place to
 * change a vendor endpoint, version, or policy-derived value.
 * (Keep in sync with the CSP allowlists in `index.html` / `public/_headers`.)
 */

// Leaflet's default marker images, served from the cdnjs CDN.
// Keep the version in sync with the `leaflet` package version in package.json.
export const LEAFLET_MARKER_BASE = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images'
export const LEAFLET_MARKER_ICON = `${LEAFLET_MARKER_BASE}/marker-icon.png`
export const LEAFLET_MARKER_ICON_2X = `${LEAFLET_MARKER_BASE}/marker-icon-2x.png`
export const LEAFLET_MARKER_SHADOW = `${LEAFLET_MARKER_BASE}/marker-shadow.png`

// OpenStreetMap Nominatim geocoding (https://operations.osmfoundation.org/policies/nominatim/)
export const NOMINATIM_SEARCH_URL = 'https://nominatim.openstreetmap.org/search'
// Max 1 request/second, measured from the *start* of the previous request,
// so we add 100ms of slack to the 1000ms policy interval.
export const NOMINATIM_MIN_INTERVAL_MS = 1100

// OpenStreetMap tiles used by the mobile discovery map. The tiles are
// darkened in CSS (`.dark-map-tiles`) so no third-party key is required.
export const OSM_TILE_URL = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
export const OSM_TILE_ATTRIBUTION =
  '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'

// Map view used when no job has coordinates to center on (downtown NYC).
export const MAP_FALLBACK_CENTER = [40.7128, -74.006]
