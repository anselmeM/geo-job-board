import { test, expect } from '@playwright/test'
import { mockSupabaseAPI } from './fixtures.js'

test.describe('Authentication', () => {
  test.beforeEach(async ({ page }) => {
    await mockSupabaseAPI(page)
  })

  test.describe('Login Page', () => {
    test('renders login form with email and password fields', async ({ page }) => {
      await page.goto('/login')

      await expect(page.getByRole('heading', { name: /sign in/i })).toBeVisible()
      await expect(page.getByLabel(/email/i)).toBeVisible()
      await expect(page.getByLabel(/^password$/i)).toBeVisible()
      await expect(page.getByRole('button', { name: /sign in|log in/i })).toBeVisible()
    })

    test('email field has type=email and required attribute', async ({ page }) => {
      await page.goto('/login')

      const emailInput = page.getByLabel(/email/i)
      await expect(emailInput).toHaveAttribute('required', '')
      await expect(emailInput).toHaveAttribute('type', 'email')
    })

    test('password field is type=password by default', async ({ page }) => {
      await page.goto('/login')

      const passwordInput = page.getByLabel(/^password$/i)
      await expect(passwordInput).toHaveAttribute('type', 'password')
    })

    test('show/hide password toggle works', async ({ page }) => {
      await page.goto('/login')

      const passwordInput = page.getByLabel(/^password$/i)
      const toggleBtn = passwordInput.locator('..').locator('button')

      await expect(passwordInput).toHaveAttribute('type', 'password')
      await toggleBtn.click()
      await expect(passwordInput).toHaveAttribute('type', 'text')
      await toggleBtn.click()
      await expect(passwordInput).toHaveAttribute('type', 'password')
    })

    test('has link to register page', async ({ page }) => {
      await page.goto('/login')

      const registerLink = page.getByRole('link', { name: /create.*account|register|sign up/i })
      await expect(registerLink).toBeVisible()
      await registerLink.click()
      await expect(page).toHaveURL(/\/register/)
    })

    test('submits credentials and navigates on success', async ({ page }) => {
      await page.route('**/auth/v1/token**', (route) =>
        route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            access_token: 'tok',
            token_type: 'bearer',
            expires_in: 3600,
            expires_at: Math.floor(Date.now() / 1000) + 3600,
            refresh_token: 'ref',
            user: { id: 'u1', email: 'test@test.com' },
          }),
        }),
      )

      await page.goto('/login')
      await page.getByLabel(/email/i).fill('test@test.com')
      await page.getByLabel(/^password$/i).fill('password123')
      await page.getByRole('button', { name: /sign in|log in/i }).click()

      await expect(page).toHaveURL(/\/dashboard/, { timeout: 10_000 })
    })
  })
})
