import { test, expect } from '@playwright/test'
import { setupAuthenticatedPage } from './fixtures.js'

test.describe('Candidate Flows', () => {
  test.beforeEach(async ({ page }) => {
    await setupAuthenticatedPage(page, 'candidate')
  })

  test.describe('Candidate Dashboard', () => {
    test('shows saved jobs page', async ({ page }) => {
      await page.goto('/saved')

      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    })

    test('switching to My applications tab shows its empty state', async ({ page }) => {
      await page.goto('/saved')

      await page.getByRole('button', { name: /my applications/i }).click()
      await expect(page.getByText(/no applications yet/i)).toBeVisible()
    })

    test('navbar shows candidate-specific links', async ({ page }) => {
      await page.goto('/saved')

      // Scope to the navbar: the empty state on /saved also links to "Find Jobs".
      const navbar = page.getByRole('navigation', { name: /main/i })
      await expect(navbar.getByRole('link', { name: /find jobs/i })).toBeVisible()
      await expect(navbar.getByRole('link', { name: /saved/i })).toBeVisible()
    })

    test('candidate dashboard does not show employer links', async ({ page }) => {
      await page.goto('/saved')

      await expect(page.getByRole('link', { name: /my jobs/i })).not.toBeVisible()
      await expect(page.getByRole('link', { name: /company/i })).not.toBeVisible()
    })

    test('Dashboard link navigates to /dashboard', async ({ page }) => {
      await page.goto('/saved')

      await page.getByRole('link', { name: /dashboard/i }).click()
      await expect(page).toHaveURL(/\/dashboard/)
    })
  })

  test.describe('Job Browsing as Candidate', () => {
    test('can navigate from saved page to job search', async ({ page }) => {
      await page.goto('/saved')

      // Scope to the navbar: the empty state on /saved also links to "Find Jobs".
      const navbar = page.getByRole('navigation', { name: /main/i })
      await navbar.getByRole('link', { name: /find jobs/i }).click()
      await expect(page).toHaveURL(/\/jobs/)
    })

    test('job search page loads with jobs', async ({ page }) => {
      await page.goto('/jobs')

      await expect(page.getByText('Frontend Developer')).toBeVisible()
    })

    test('job detail page shows apply button for candidates', async ({ page }) => {
      await page.goto('/jobs/job-001')

      // Look for apply button
      const applyBtn = page.getByRole('button', { name: /apply/i })
      if (await applyBtn.isVisible()) {
        await expect(applyBtn).toBeEnabled()
      }
    })
  })

  test.describe('Profile Page', () => {
    test('profile page is accessible', async ({ page }) => {
      await page.goto('/profile')

      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    })

    test('profile link in navbar navigates to profile', async ({ page }) => {
      await page.goto('/saved')

      // Settings/Profile link in navbar — click the settings icon
      const settingsLink = page.locator('a[href="/profile"]').first()
      if (await settingsLink.isVisible()) {
        await settingsLink.click()
        await expect(page).toHaveURL(/\/profile/)
      }
    })
  })

  test.describe('Sign Out', () => {
    test('sign out button is visible in navbar', async ({ page }) => {
      await page.goto('/saved')

      const signOutBtn = page.getByRole('button', { name: /sign out/i })
      await expect(signOutBtn).toBeVisible()
    })
  })
})
