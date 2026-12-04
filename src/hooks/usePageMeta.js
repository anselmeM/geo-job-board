import { useEffect } from 'react'

/**
 * Sets document.title and optional meta tags for the current page.
 * @param {string} title — page title (appended to " | GeoJobs")
 * @param {object} meta — optional { description, url, type, image }
 */
export default function usePageMeta(title, meta = {}) {
  useEffect(() => {
    document.title = title ? `${title} | GeoJobs` : 'GeoJobs — Geographic Job Board'

    const setMeta = (name, content, attr = 'name') => {
      if (!content) return
      let el = document.querySelector(`meta[${attr}="${name}"]`)
      if (!el) {
        el = document.createElement('meta')
        el.setAttribute(attr, name)
        document.head.appendChild(el)
      }
      el.setAttribute('content', content)
    }

    setMeta(
      'description',
      meta.description ||
        'Find your next job with GeoJobs — the geographic job board with interactive map search.',
    )
    setMeta('og:title', title || 'GeoJobs', 'property')
    setMeta('og:description', meta.description || 'Find your next job with GeoJobs', 'property')
    setMeta('og:type', meta.type || 'website', 'property')
    if (meta.url) setMeta('og:url', meta.url, 'property')
    if (meta.image) setMeta('og:image', meta.image, 'property')

    return () => {
      document.title = 'GeoJobs'
    }
  }, [title, meta.description, meta.url, meta.type, meta.image])
}
