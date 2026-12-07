import { defineConfig } from '@playwright/test'
import { existsSync, readFileSync } from 'fs'

// Load .env (if present) so process.env.VITE_* are available in test code.
// A missing .env must not crash the run — tests that need env vars should
// skip themselves or fail with a clear message instead of ENOENT at config load.
if (existsSync('.env')) {
  for (const line of readFileSync('.env', 'utf8').split('\n')) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const eqIdx = trimmed.indexOf('=')
    if (eqIdx < 0) continue
    const key = trimmed.slice(0, eqIdx).trim()
    const val = trimmed.slice(eqIdx + 1).trim()
    if (!(key in process.env)) process.env[key] = val
  }
}

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [['html', { open: 'never' }]],
  use: {
    baseURL: 'http://localhost:4173',
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: { browserName: 'chromium' },
    },
  ],
  webServer: {
    command: 'npm run build && npm run preview -- --port 4173 --strictPort',
    url: 'http://localhost:4173',
    // Always start our own server. Reusing whatever listens on the port can
    // silently run the suite against an unrelated app.
    reuseExistingServer: false,
    timeout: 30_000,
    // E2E tests intercept every Supabase request (see e2e/fixtures.js), so they
    // only need syntactically valid values here — createClient() throws on an
    // empty URL, which would prevent the app from booting on a fresh clone.
    env: {
      VITE_SUPABASE_URL: process.env.VITE_SUPABASE_URL || 'https://placeholder.supabase.co',
      VITE_SUPABASE_ANON_KEY: process.env.VITE_SUPABASE_ANON_KEY || 'placeholder-anon-key',
    },
  },
})
