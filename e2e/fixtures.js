/**
 * Shared fixtures and helpers for E2E tests.
 * All Supabase API calls are intercepted — no real backend needed.
 */

export const MOCK_CANDIDATE_USER = {
  id: 'test-candidate-id-001',
  email: 'candidate@test.com',
  role: 'candidate',
}

export const MOCK_EMPLOYER_USER = {
  id: 'test-employer-id-001',
  email: 'employer@test.com',
  role: 'employer',
}

export const MOCK_CANDIDATE_PROFILE = {
  id: MOCK_CANDIDATE_USER.id,
  email: MOCK_CANDIDATE_USER.email,
  role: 'candidate',
  full_name: 'Test Candidate',
  created_at: '2025-01-01T00:00:00Z',
}

export const MOCK_EMPLOYER_PROFILE = {
  id: MOCK_EMPLOYER_USER.id,
  email: MOCK_EMPLOYER_USER.email,
  role: 'employer',
  full_name: 'Test Employer',
  created_at: '2025-01-01T00:00:00Z',
}

export const MOCK_COMPANY = {
  id: 'test-company-id-001',
  name: 'Test Corp',
  description: 'A great test company',
  website: 'https://testcorp.com',
  employer_id: MOCK_EMPLOYER_USER.id,
}

export const MOCK_JOBS = [
  {
    id: 'job-001',
    title: 'Frontend Developer',
    description: 'Build amazing UIs with React and TypeScript.',
    company_name: 'Test Corp',
    company_id: MOCK_COMPANY.id,
    employer_id: MOCK_EMPLOYER_USER.id,
    location_city: 'San Francisco',
    location_state: 'CA',
    location_country: 'USA',
    latitude: 37.7749,
    longitude: -122.4194,
    salary_min: 80000,
    salary_max: 120000,
    salary_currency: 'USD',
    job_type: 'on-site',
    is_active: true,
    application_deadline: '2026-12-31',
    created_at: '2025-06-01T00:00:00Z',
    view_count: 42,
  },
  {
    id: 'job-002',
    title: 'Backend Engineer',
    description: 'Design and build scalable APIs with Node.js.',
    company_name: 'TechStart',
    company_id: 'company-002',
    employer_id: 'employer-002',
    location_city: 'New York',
    location_state: 'NY',
    location_country: 'USA',
    latitude: 40.7128,
    longitude: -74.006,
    salary_min: 100000,
    salary_max: 150000,
    salary_currency: 'USD',
    job_type: 'remote',
    is_active: true,
    application_deadline: '2026-12-31',
    created_at: '2025-05-15T00:00:00Z',
    view_count: 128,
  },
  {
    id: 'job-003',
    title: 'Full Stack Developer',
    description: 'Work across the entire stack using modern technologies.',
    company_name: 'GeoWorks',
    company_id: 'company-003',
    employer_id: 'employer-003',
    location_city: 'Austin',
    location_state: 'TX',
    location_country: 'USA',
    latitude: 30.2672,
    longitude: -97.7431,
    salary_min: 90000,
    salary_max: 130000,
    salary_currency: 'USD',
    job_type: 'hybrid',
    is_active: true,
    application_deadline: null,
    created_at: '2025-04-20T00:00:00Z',
    view_count: 75,
  },
]

/**
 * Build a Supabase-style session object for localStorage injection.
 * Stores user both inline and separately for maximum compatibility.
 */
function buildSessionData(user, role) {
  const now = Math.floor(Date.now() / 1000)
  const userData = {
    id: user.id,
    email: user.email,
    aud: 'authenticated',
    role: 'authenticated',
    app_metadata: { provider: 'email' },
    user_metadata: { role },
    created_at: '2025-01-01T00:00:00Z',
  }
  return {
    session: {
      access_token: 'test-access-token',
      token_type: 'bearer',
      expires_in: 3600,
      expires_at: now + 3600,
      refresh_token: 'test-refresh-token',
      user: userData,
    },
    user: { user: userData },
  }
}

/**
 * Intercept all Supabase REST + Auth API calls with mock responses.
 */
export async function mockSupabaseAPI(page, { user = null, profile = null } = {}) {
  // External CDN assets (Leaflet CSS, Google Fonts) are render-blocking in
  // index.html. Abort them so page loads never wait on third-party networks.
  await page.route(
    /^https:\/\/(unpkg\.com|fonts\.googleapis\.com|fonts\.gstatic\.com)\//,
    (route) => route.abort(),
  )

  // Auth endpoints
  await page.route('**/auth/v1/token**', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        access_token: 'test-access-token',
        token_type: 'bearer',
        expires_in: 3600,
        expires_at: Math.floor(Date.now() / 1000) + 3600,
        refresh_token: 'test-refresh-token',
        user: user || null,
      }),
    }),
  )

  await page.route('**/auth/v1/user**', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(user || {}),
    }),
  )

  await page.route('**/auth/v1/logout**', (route) => route.fulfill({ status: 204, body: '' }))

  // Supabase REST (PostgREST)
  await page.route('**/rest/v1/**', async (route) => {
    // Skip RPC routes — they're handled by the separate rpc handler below
    if (route.request().url().includes('/rest/v1/rpc/')) return route.fallback()

    const url = new URL(route.request().url())
    const table = url.pathname.split('/rest/v1/')[1]?.split('?')[0]
    if (!table) return route.fallback()

    const responses = {
      profiles: profile ? [profile] : [],
      jobs: MOCK_JOBS,
      companies: [MOCK_COMPANY],
      favorites: [],
      applications: [],
      resumes: [],
      saved_searches: [],
    }

    let data = responses[table] ?? []

    // Support PostgREST-style filters: ?id=eq.xxx, ?employer_id=eq.xxx
    const params = url.searchParams
    for (const [key, value] of params.entries()) {
      const match = value.match(/^eq\.(.+)$/)
      if (match) {
        const filterVal = match[1]
        data = data.filter((row) => String(row[key]) === filterVal)
      }
    }

    // If the request Accept header is application/vnd.pgrst.object+json
    // (set by .single()), return a single object instead of an array
    const accept = route.request().headers()['accept'] || ''
    const isSingle = accept.includes('application/vnd.pgrst.object+json')

    if (isSingle) {
      const single = Array.isArray(data) ? (data[0] ?? null) : data
      route.fulfill({
        status: single ? 200 : 406,
        contentType: 'application/vnd.pgrst.object+json',
        body: single
          ? JSON.stringify(single)
          : JSON.stringify({
              code: 'PGRST116',
              details: 'Results contain 0 rows',
              hint: null,
              message: 'JSON object requested, multiple (or no) rows returned',
            }),
      })
    } else {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        headers: { 'content-range': `0-${data.length - 1}/${data.length}` },
        body: JSON.stringify(data),
      })
    }
  })

  // PostGIS RPC
  await page.route('**/rest/v1/rpc/**', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(MOCK_JOBS),
    }),
  )
}

/**
 * Set up an authenticated session. Injects localStorage + mocks all APIs.
 * Reads VITE_SUPABASE_URL from .env to compute the correct Supabase storage key.
 */
export async function setupAuthenticatedPage(page, role = 'candidate') {
  const user = role === 'employer' ? MOCK_EMPLOYER_USER : MOCK_CANDIDATE_USER
  const profile = role === 'employer' ? MOCK_EMPLOYER_PROFILE : MOCK_CANDIDATE_PROFILE

  // Compute the correct Supabase localStorage key from the project URL.
  // Supabase v2 uses: sb-<project-ref>-auth-token
  const supabaseUrl = process.env.VITE_SUPABASE_URL || 'https://placeholder.supabase.co'
  const ref = new URL(supabaseUrl).host.split('.')[0]
  const storageKey = `sb-${ref}-auth-token`

  const sessionData = buildSessionData(user, role)

  await page.addInitScript(
    ({ key, session, userObj }) => {
      localStorage.setItem(key, JSON.stringify(session))
      localStorage.setItem(key + '-user', JSON.stringify(userObj))
    },
    {
      key: storageKey,
      session: sessionData.session,
      userObj: sessionData.user,
    },
  )

  await mockSupabaseAPI(page, { user, profile })
}
