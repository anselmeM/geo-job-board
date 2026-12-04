import { describe, it, expect, afterEach } from 'vitest'
import { renderHook } from '@testing-library/react'
import usePageMeta from './usePageMeta'

describe('usePageMeta', () => {
  afterEach(() => {
    document.title = ''
    // Clean up meta tags
    document.querySelectorAll('meta[data-test]').forEach((el) => el.remove())
  })

  it('sets document.title with app name suffix', () => {
    renderHook(() => usePageMeta('Find Jobs'))
    expect(document.title).toBe('Find Jobs | GeoJobs')
  })

  it('sets default title when no title provided', () => {
    renderHook(() => usePageMeta(''))
    expect(document.title).toBe('GeoJobs — Geographic Job Board')
  })

  it('sets og:title meta tag', () => {
    renderHook(() => usePageMeta('Dashboard', { description: 'View your dashboard' }))
    const ogTitle = document.querySelector('meta[property="og:title"]')
    expect(ogTitle?.getAttribute('content')).toBe('Dashboard')
  })

  it('sets description meta tag', () => {
    renderHook(() => usePageMeta('Test', { description: 'A test page' }))
    const desc = document.querySelector('meta[name="description"]')
    expect(desc?.getAttribute('content')).toBe('A test page')
  })

  it('resets title on unmount', () => {
    const { unmount } = renderHook(() => usePageMeta('Temp'))
    expect(document.title).toBe('Temp | GeoJobs')
    unmount()
    expect(document.title).toBe('GeoJobs')
  })
})
