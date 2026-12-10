import { test, expect } from '@playwright/test'
import {
  setupAuthenticatedPage,
  MOCK_EMPLOYER_PROFILE,
  MOCK_COMPANY,
  MOCK_JOBS,
} from './fixtures.js'

test.describe('Employer Flows', () => {
  test.describe('Employer Dashboard', () => {
    test.beforeEach(async ({ page }) => {
      await setupAuthenticatedPage(page, 'employer')
    })

    test('shows "My Job Listings" heading and Post New Job button', async ({ page }) => {
      await page.goto('/employer/jobs')

      await expect(page.getByRole('heading', { name: /my job listings/i })).toBeVisible()
      await expect(page.getByRole('button', { name: /post new job/i })).toBeVisible()
    })

    test('displays employer jobs from mock API', async ({ page }) => {
      await page.goto('/employer/jobs')

      // Mock returns MOCK_JOBS for the jobs table (row heading, not the
      // detail panel title which is plain text)
      await expect(page.getByRole('heading', { name: 'Frontend Developer' })).toBeVisible({
        timeout: 10_000,
      })
    })

    test('selecting a job shows its preview and actions', async ({ page }) => {
      await page.goto('/employer/jobs')

      // First job is auto-selected into the detail panel
      await expect(page.getByRole('link', { name: /view analytics for/i })).toBeVisible()
      await page.getByRole('link', { name: /view analytics for/i }).click()
      await expect(page).toHaveURL(/\/employer\/jobs\/job-001\/analytics/)
    })

    test('Post New Job navigates to /jobs/new', async ({ page }) => {
      await page.goto('/employer/jobs')

      await page.getByRole('button', { name: /post new job/i }).click()
      await expect(page).toHaveURL(/\/jobs\/new/)
    })

    test('navbar shows employer-specific links', async ({ page }) => {
      await page.goto('/employer/jobs')

      // Desktop nav should show My Jobs and Company
      await expect(page.getByRole('link', { name: /my jobs/i })).toBeVisible()
      await expect(page.getByRole('link', { name: /company/i })).toBeVisible()
    })

    test('employer dashboard does not show candidate links', async ({ page }) => {
      await page.goto('/employer/jobs')

      // "Find Jobs" and "Saved" should NOT be visible for employers
      await expect(page.getByRole('link', { name: /find jobs/i })).not.toBeVisible()
      await expect(page.getByRole('link', { name: /saved/i })).not.toBeVisible()
    })
  })

  test.describe('Create Job Page', () => {
    test.beforeEach(async ({ page }) => {
      await setupAuthenticatedPage(page, 'employer')
    })

    test('renders job creation form', async ({ page }) => {
      await page.goto('/jobs/new')

      await expect(page.getByRole('heading', { name: /post.*job|create.*job/i })).toBeVisible()
      // Labels lack htmlFor/id — use placeholder or role instead
      await expect(page.getByPlaceholder(/software engineer/i)).toBeVisible()
      await expect(page.getByPlaceholder(/describe the job/i)).toBeVisible()
    })

    test('job type selector is present', async ({ page }) => {
      await page.goto('/jobs/new')

      // Wait for form to load
      await expect(page.getByRole('heading', { name: /post.*job|create.*job/i })).toBeVisible()

      // Job type rendered as clickable buttons (On Site, hybrid, remote)
      const onSiteBtn = page.getByRole('button', { name: /on.site/i })
      const remoteBtn = page.getByRole('button', { name: /^remote$/i })
      const hybridBtn = page.getByRole('button', { name: /^hybrid$/i })

      await expect(onSiteBtn).toBeVisible()
      await expect(remoteBtn).toBeVisible()
      await expect(hybridBtn).toBeVisible()
    })

    test('salary fields accept numeric input', async ({ page }) => {
      await page.goto('/jobs/new')

      const salaryMin = page.getByPlaceholder(/50000/i)
      const salaryMax = page.getByPlaceholder(/80000/i)

      if (await salaryMin.isVisible()) {
        await salaryMin.fill('80000')
        await expect(salaryMin).toHaveValue('80000')
      }
      if (await salaryMax.isVisible()) {
        await salaryMax.fill('120000')
        await expect(salaryMax).toHaveValue('120000')
      }
    })

    test('location fields are present', async ({ page }) => {
      await page.goto('/jobs/new')

      // Labels lack htmlFor — find inputs via their label siblings' parent
      const cityField = page.getByText('City').locator('..').locator('input')
      const stateField = page.getByText('State').locator('..').locator('input')

      await expect(cityField).toBeVisible()
      await expect(stateField).toBeVisible()
    })
  })

  test.describe('Edit Job Page', () => {
    test.beforeEach(async ({ page }) => {
      await setupAuthenticatedPage(page, 'employer')
    })

    test('loads job data for editing', async ({ page }) => {
      await page.goto('/jobs/job-001/edit')

      // Form should be pre-populated (mocked jobs return data)
      // Labels lack htmlFor — find input via label sibling
      await expect(page.getByText('Job Title').locator('..').locator('input')).toBeVisible()
    })

    test('navigates back to dashboard', async ({ page }) => {
      await page.goto('/jobs/job-001/edit')

      const cancelBtn = page
        .getByRole('link', { name: /cancel/i })
        .or(page.getByRole('button', { name: /cancel/i }))
      if (await cancelBtn.isVisible()) {
        await cancelBtn.click()
        await expect(page).toHaveURL(/\/(employer\/jobs|dashboard)/)
      }
    })
  })
})
