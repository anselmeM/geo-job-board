// Geocoding service using OpenStreetMap Nominatim
import { NOMINATIM_MIN_INTERVAL_MS, NOMINATIM_SEARCH_URL } from '../lib/externalUrls'

export const geocodingService = {
  // In-memory cache to avoid repeat geocoding calls
  _cache: new Map(),
  // Rate limiting: max 1 request per second per Nominatim policy
  _lastRequestTime: 0,

  async geocodeAddress(address) {
    if (!address || !address.trim()) return null

    const cacheKey = address.trim().toLowerCase()
    if (this._cache.has(cacheKey)) {
      return this._cache.get(cacheKey)
    }

    // Enforce Nominatim's 1 req/sec rate limit (see NOMINATIM_MIN_INTERVAL_MS)
    const now = Date.now()
    const timeSinceLastRequest = now - this._lastRequestTime
    if (timeSinceLastRequest < NOMINATIM_MIN_INTERVAL_MS) {
      await new Promise((resolve) =>
        setTimeout(resolve, NOMINATIM_MIN_INTERVAL_MS - timeSinceLastRequest),
      )
    }

    try {
      this._lastRequestTime = Date.now()
      const response = await fetch(
        `${NOMINATIM_SEARCH_URL}?format=json&q=${encodeURIComponent(address)}&limit=1`,
      )
      if (!response.ok) {
        throw new Error(`Geocoding request failed with status ${response.status}`)
      }
      const data = await response.json()

      let result = null
      if (data && data.length > 0) {
        result = {
          lat: parseFloat(data[0].lat),
          lng: parseFloat(data[0].lon),
          displayName: data[0].display_name,
        }
      }

      this._cache.set(cacheKey, result)
      return result
    } catch (error) {
      console.error('Geocoding error:', error)
      return null
    }
  },
}
