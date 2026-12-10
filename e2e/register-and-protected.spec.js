import { test, expect } from '@playwright/test'
import { mockSupabaseAPI } from './fixtures.js'

test.describe('Register Page', () => {
  test.beforeEach(async ({ page }) => {
    await mockSupabaseAPI(page)
  })

  test('renders registration form with role selection', async ({ page }) => {
    await page.goto('/register')

    await expect(page.getByRole('heading', { name: /create.*account/i })).toBeVisible()
    await expect(page.getByText(/job seeker/i)).toBeVisible()
    await expect(page.getByRole('button', { name: /employer/i })).toBeVisible()
  })

  test('role selection toggles between candidate and employer', async ({ page }) => {
    await page.goto('/register')

    const candidateBtn = page.getByRole('button', { name: /job seeker/i })
    const employerBtn = page.getByRole('button', { name: /employer/i })

    await employerBtn.click()
    await expect(employerBtn).toBeVisible()

    await candidateBtn.click()
    await expect(candidateBtn).toBeVisible()
  })

  test('password requirements message is shown', async ({ page }) => {
    await page.goto('/register')

    await expect(page.getByText(/at least 8 characters/i)).toBeVisible()
  })

  test('has link to login page', async ({ page }) => {
    await page.goto('/register')

    const loginLink = page.locator('#main-content').getByRole('link', { name: /sign in/i })
    await expect(loginLink).toBeVisible()
    await loginLink.click()
    await expect(page).toHaveURL(/\/login/)
  })

  test('confirm password field exists', async ({ page }) => {
    await page.goto('/register')

    const confirmInput = page.getByLabel(/confirm.*password/i)
    await expect(confirmInput).toBeVisible()
    await expect(confirmInput).toHaveAttribute('type', 'password')
  })

  test('email field has correct attributes', async ({ page }) => {
    await page.goto('/register')

    const emailInput = page.getByLabel(/email/i)
    await expect(emailInput).toHaveAttribute('type', 'email')
    await expect(emailInput).toHaveAttribute('autocomplete', 'email')
  })
})

test.describe('Protected Routes', () => {
  test.beforeEach(async ({ page }) => {
    await mockSupabaseAPI(page)
  })

  test('unauthenticated user redirected from /dashboard to /login', async ({ page }) => {
    await page.goto('/dashboard')
    await expect(page).toHaveURL(/\/login/, { timeout: 10_000 })
  })

  test('unauthenticated user redirected from /employer/jobs to /login', async ({ page }) => {
    await page.goto('/employer/jobs')
    await expect(page).toHaveURL(/\/login/, { timeout: 10_000 })
  })

  test('unauthenticated user redirected from /saved to /login', async ({ page }) => {
    await page.goto('/saved')
    await expect(page).toHaveURL(/\/login/, { timeout: 10_000 })
  })

  test('unauthenticated user redirected from /jobs to /login', async ({ page }) => {
    await page.goto('/jobs')
    await expect(page).toHaveURL(/\/login/, { timeout: 10_000 })
  })

  test('unauthenticated user redirected from /jobs/:id to /login', async ({ page }) => {
    await page.goto('/jobs/job-001')
    await expect(page).toHaveURL(/\/login/, { timeout: 10_000 })
  })
})
