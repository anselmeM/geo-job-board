import { test, expect } from '@playwright/test'
import { setupAuthenticatedPage, mockSupabaseAPI } from './fixtures.js'

/**
 * Guards the Content Security Policy defined in index.html.
 *
 * Loads the key routes and fails if the browser reports any CSP violation
 * (via console errors or the securitypolicyviolation DOM event). This lets us
 * tighten script-src without silently breaking JSON-LD, Leaflet, fonts, etc.
 */

const PUBLIC_ROUTES = ['/', '/login', '/register', '/privacy', '/terms']

async function collectViolations(page) {
  const violations = []

  page.on('console', (msg) => {
    if (msg.type() === 'error' && msg.text().includes('Content Security Policy')) {
      violations.push(msg.text())
    }
  })

  await page.addInitScript(() => {
    window.__cspViolations = []
    document.addEventListener('securitypolicyviolation', (e) => {
      window.__cspViolations.push(`${e.effectiveDirective}: ${e.blockedURI}`)
    })
  })

  return violations
}

async function assertNoViolations(page, violations, route) {
  const domViolations = await page.evaluate(() => window.__cspViolations ?? [])
  expect([...violations, ...domViolations], `CSP violations on ${route}`).toEqual([])
}

test.describe('Content Security Policy', () => {
  test('public routes load without CSP violations', async ({ page }) => {
    await mockSupabaseAPI(page)

    for (const route of PUBLIC_ROUTES) {
      const violations = await collectViolations(page)
      await page.goto(route)
      await page.waitForLoadState('networkidle')
      await assertNoViolations(page, violations, route)
    }
  })

  test('job detail renders JSON-LD structured data under strict script-src', async ({ page }) => {
    await setupAuthenticatedPage(page, 'candidate')

    const violations = await collectViolations(page)
    await page.goto('/jobs/job-001')
    await page.waitForLoadState('networkidle')

    // The JSON-LD <script type="application/ld+json"> is a data block, so it
    // must survive script-src 'self' with no unsafe-inline.
    const jsonLd = page.locator('script[type="application/ld+json"]')
    await expect(jsonLd).toHaveCount(1)
    const parsed = JSON.parse(await jsonLd.textContent())
    expect(parsed['@type']).toBe('JobPosting')
    expect(parsed.title).toBe('Frontend Developer')

    await assertNoViolations(page, violations, '/jobs/job-001')
  })

  test('authenticated routes load without CSP violations', async ({ page }) => {
    await setupAuthenticatedPage(page, 'candidate')

    for (const route of ['/dashboard', '/saved', '/profile', '/jobs', '/jobs/job-001']) {
      const violations = await collectViolations(page)
      await page.goto(route)
      await page.waitForLoadState('networkidle')
      await assertNoViolations(page, violations, route)
    }
  })

  test('script-src does not allow unsafe-inline or unsafe-eval', async ({ page }) => {
    await mockSupabaseAPI(page)
    await page.goto('/')

    const csp = await page.evaluate(() => {
      const meta = document.querySelector('meta[http-equiv="Content-Security-Policy"]')
      return meta?.getAttribute('content') ?? ''
    })

    expect(csp).toContain("script-src 'self'")
    expect(csp).not.toMatch(/script-src[^;]*unsafe-inline/)
    expect(csp).not.toMatch(/script-src[^;]*unsafe-eval/)
  })
})
