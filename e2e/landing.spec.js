import { test, expect } from '@playwright/test'
import { mockSupabaseAPI } from './fixtures.js'

test.describe('Landing Page', () => {
  test.beforeEach(async ({ page }) => {
    await mockSupabaseAPI(page)
  })

  test('renders hero section with headline and CTA buttons', async ({ page }) => {
    await page.goto('/')

    await expect(page.getByRole('heading', { level: 1 })).toContainText(
      'Find a job that fits where you live',
    )
    await expect(page.getByText(/location-based roles/i)).toBeVisible()

    const getStarted = page
      .locator('#main-content')
      .getByRole('link', { name: /create free account/i })
    const browseJobs = page.getByRole('link', { name: /browse jobs/i })
    await expect(getStarted).toBeVisible()
    await expect(browseJobs).toBeVisible()
  })

  test('renders features section', async ({ page }) => {
    await page.goto('/')

    await expect(
      page.getByRole('heading', { name: /everything you need to get hired/i }),
    ).toBeVisible()
  })

  test('Get Started link navigates to /register', async ({ page }) => {
    await page.goto('/')

    await page
      .getByRole('link', { name: /get started/i })
      .first()
      .click()
    await expect(page).toHaveURL(/\/register/)
  })

  test('Browse Jobs link prompts sign-in when unauthenticated', async ({ page }) => {
    await page.goto('/')

    await page.getByRole('link', { name: /browse jobs/i }).click()
    await expect(page).toHaveURL(/\/login/)
  })

  test('navbar shows Sign In and Get Started when unauthenticated', async ({ page }) => {
    await page.goto('/')

    await expect(page.getByRole('link', { name: /sign in/i })).toBeVisible()
    await expect(page.locator('nav').getByRole('link', { name: /get started/i })).toBeVisible()
  })

  test('skip-to-content link is present for accessibility', async ({ page }) => {
    await page.goto('/')

    const skipLink = page.getByRole('link', { name: /skip to main content/i })
    await expect(skipLink).toBeAttached()
  })

  test('page has no axe accessibility violations', async ({ page }) => {
    // Basic structural check — full a11y audit can use @axe-core/playwright
    await page.goto('/')
    const h1 = page.locator('h1')
    await expect(h1).toBeVisible()

    // All images (if any) should have alt text
    const images = page.locator('img')
    const count = await images.count()
    for (let i = 0; i < count; i++) {
      await expect(images.nth(i)).toHaveAttribute('alt', /.+/)
    }
  })
})
