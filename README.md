# GeoJobs — Geographic Job Board

Find jobs by location. An interactive job board with map-based searching, location-aware filtering, and full application tracking.

## Tech Stack

| Layer         | Technology                                        |
| ------------- | ------------------------------------------------- |
| Framework     | React 19 + Vite 8                                 |
| Styling       | Tailwind CSS 4                                    |
| Maps          | Leaflet + react-leaflet + marker clusters         |
| Icons         | Lucide React                                      |
| Backend       | Supabase (PostgreSQL + Auth + Storage)            |
| Data fetching | TanStack Query (React Query v5)                   |
| State         | React Context (auth) + React Query (server state) |
| Testing       | Vitest + Testing Library                          |
| CI/CD         | GitHub Actions                                    |
| Linting       | ESLint 9 + eslint-plugin-react                    |
| Git hooks     | Husky + lint-staged + commitlint                  |

## Quick Start

### Prerequisites

- Node.js 18+
- A Supabase account ([free tier works](https://supabase.com))

### Setup

```bash
git clone <repo-url>
cd geo-job-board
npm install
cp .env.example .env
```

Edit `.env` with your Supabase credentials (from [project settings → API](https://app.supabase.com/project/_/settings/api)).

Run the database schema:

1. Open your Supabase project → **SQL Editor**
2. Run `supabase-schema.sql` (core tables: profiles, jobs, favorites, applications)
3. Run the files under `migrations/` and `supabase/migrations/` in the order listed in [`SQL_VERIFICATION.md`](SQL_VERIFICATION.md)

```bash
npm run dev        # Start dev server (http://localhost:5173)
```

## Available Scripts

| Command                 | Description                              |
| ----------------------- | ---------------------------------------- |
| `npm run dev`           | Start Vite dev server                    |
| `npm run build`         | Production build                         |
| `npm run preview`       | Preview production build                 |
| `npm run lint`          | Run ESLint (0 warnings, 0 errors target) |
| `npm run format`        | Format everything with Prettier          |
| `npm run format:check`  | Verify formatting (CI gate)              |
| `npm test`              | Run the unit test suite (vitest)         |
| `npm run test:watch`    | Run tests in watch mode                  |
| `npm run test:coverage` | Run tests with coverage report           |
| `npm run test:e2e`      | Run Playwright end-to-end tests          |

## Environment Variables

| Variable                 | Description                     |
| ------------------------ | ------------------------------- |
| `VITE_SUPABASE_URL`      | Your Supabase project URL       |
| `VITE_SUPABASE_ANON_KEY` | Your Supabase anonymous API key |

## Architecture

```
src/
├── components/          # Reusable UI components
│   ├── mobile/          # Mobile-specific views
│   │   ├── OnboardingFlow.jsx
│   │   ├── BottomDrawer.jsx
│   │   ├── DiscoveryMap.jsx
│   │   ├── Chat.jsx
│   │   └── Modals.jsx
│   ├── JobForm.jsx         # Shared create/edit job form
│   ├── JobFiltersPanel.jsx # JobSearch filter panel
│   ├── ErrorBoundary.jsx
│   ├── JobMap.jsx
│   ├── Navbar.jsx
│   ├── ProtectedRoute.jsx
│   ├── ResumeUploader.jsx
│   ├── SavedSearchList.jsx
│   ├── Skeletons.jsx
│   └── SimpleLineChart.jsx
├── contexts/
│   ├── AuthContext.jsx   # Auth state provider
│   └── ToastContext.jsx  # Global toast notifications
├── hooks/
│   └── useJobs.js         # TanStack Query hooks (jobs, saved/applied, resumes)
├── lib/
│   ├── supabase.js        # Supabase client
│   └── externalUrls.js    # External service URLs + tuning constants
├── pages/                 # Route-level page components
│   ├── Landing.jsx
│   ├── Login.jsx
│   ├── Register.jsx
│   ├── Dashboard.jsx
│   ├── CandidateDashboard.jsx
│   ├── EmployerDashboard.jsx
│   ├── JobSearch.jsx
│   ├── JobDetail.jsx
│   ├── CreateJob.jsx
│   ├── EditJob.jsx
│   ├── JobAnalytics.jsx
│   ├── CompanyProfile.jsx
│   ├── MobileCandidate.jsx
│   ├── Profile.jsx
│   ├── ForgotPassword.jsx
│   └── ResetPassword.jsx
├── services/             # API layer — the only code that talks to Supabase
│   ├── jobService.js
│   ├── authService.js
│   ├── profileService.js
│   ├── companyService.js
│   ├── analyticsService.js
│   ├── resumeService.js
│   ├── geocodingService.js
│   └── searchService.js
├── utils/
│   └── format.js         # Shared formatting (salary, dates)
└── test/
    └── setup.js
```

### Data Flow

```
Pages ← hooks/useJobs (TanStack Query) ← services/* (Supabase) ← PostgreSQL
 │                                           │
 └── AuthContext (React Context) ← Supabase Auth
```

- **Pages** render UI and call hooks for data
- **Hooks** (`useJobs`, `useCompany`, etc.) manage caching, deduplication, and stale-while-revalidate via TanStack Query
- **Services** encapsulate Supabase queries — never called directly from pages
- **AuthContext** provides user session, profile, and role via React Context

### Routes

| Path                           | Page               | Auth      |
| ------------------------------ | ------------------ | --------- |
| `/`                            | Landing            | Public    |
| `/login`                       | Login              | Public    |
| `/register`                    | Register           | Public    |
| `/forgot-password`             | ForgotPassword     | Public    |
| `/reset-password`              | ResetPassword      | Public    |
| `/jobs`                        | JobSearch          | Public    |
| `/jobs/:id`                    | JobDetail          | Public    |
| `/dashboard`                   | Dashboard          | Protected |
| `/saved`                       | CandidateDashboard | Candidate |
| `/mobile`                      | MobileCandidate    | Candidate |
| `/profile`                     | Profile            | Protected |
| `/jobs/new`                    | CreateJob          | Employer  |
| `/jobs/:id/edit`               | EditJob            | Employer  |
| `/employer/jobs`               | EmployerDashboard  | Employer  |
| `/employer/jobs/:id/analytics` | JobAnalytics       | Employer  |
| `/company`                     | CompanyProfile     | Employer  |

## Database Schema

### Core Tables

| Table          | Purpose                         | RLS                                |
| -------------- | ------------------------------- | ---------------------------------- |
| `profiles`     | User profiles (id, email, role) | Owned by user                      |
| `jobs`         | Job postings with lat/lng       | Employer owns; all can view active |
| `applications` | Job applications with status    | Candidate/employer view            |
| `favorites`    | Saved/favorited jobs            | Candidate manages                  |

### Phase 1 Tables (`migrations/phase1-setup.sql`)

| Table                  | Purpose                               |
| ---------------------- | ------------------------------------- |
| `companies`            | Employer company profiles with logo   |
| `application_timeline` | Status change events per application  |
| `resumes`              | Candidate resume uploads (PDF/DOCX)   |
| `saved_searches`       | Saved search filters with JSONB query |
| `search_jobs()`        | PostgreSQL full-text search function  |

### Storage Buckets

- `resumes` — Candidate resume files (PDF, DOC, DOCX, max 5MB)
- `companies` — Company logo images (PNG, JPG, SVG)

## Testing

- **283 tests** across 30 test files
- Coverage gates enforced in CI: 78% statements / 73% branches / 78% functions / 81% lines (current ≈ 80 / 75 / 81 / 84)
- Framework: Vitest + Testing Library + jest-axe (accessibility regression tests)
- Coverage: `npm run test:coverage`

Run a single test file: `npm test -- path/to/file.test.js`

## Git Hooks

Pre-commit (`lint-staged`): `eslint --fix --max-warnings=0` then `prettier --write` on
staged JS/JSX; `prettier --write` on staged JSON/MD/CSS/YAML.
Commit messages must follow [Conventional Commits](https://www.conventionalcommits.org/):

```
feat: add saved-searches UI to JobSearch
fix: correct lat/lng field mismatch in distance filter
refactor: extract formatSalary into shared util
```

## Bundle Strategy

Pages are lazy-loaded via `React.lazy` + `Suspense`. Vendor chunks are split:

- `vendor-react` — React + React DOM + Router
- `vendor-supabase` — Supabase JS client
- `vendor-leaflet` — Leaflet + react-leaflet (deferred, loads on `/jobs`)
- `vendor-icons` — Lucide React icons

Initial JS payload: ~474 KB raw / ~131 KB gzip.

## Deployment

```bash
npm run build   # Output in dist/
```

Deploy `dist/` to any static host (Vercel, Netlify, Cloudflare Pages, S3+CloudFront).
Ensure the following environment variables are set in your deployment:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

### Security headers

The repo ships header configs for the common static hosts:

- `vercel.json` — applied automatically on Vercel
- `public/_headers` — copied into `dist/`, read by Netlify and Cloudflare Pages
- **S3+CloudFront** — add the equivalent headers in a CloudFront response headers
  policy (or a Lambda@Edge function). At minimum: `X-Frame-Options`,
  `X-Content-Type-Options`, `Referrer-Policy`, `Strict-Transport-Security`, and
  the `Content-Security-Policy` from `public/_headers`.

The CSP is defined twice on purpose: as an HTTP header (where supported) and as
a meta tag in `index.html` (fallback for hosts without header config).

### SPA routing and caching

The app uses client-side routing, so every host must serve `index.html` for
unknown paths:

- `vercel.json` - `rewrites` send unmatched paths to `/index.html`
- `public/_redirects` - the equivalent for Netlify / Cloudflare Pages
- **S3+CloudFront** - set the distribution's error document (403/404) to
  `/index.html` with a 200 response

Hashed files under `/assets/*` are cached for a year (`immutable`), while
`index.html` is revalidated on every visit. Both configs ship these rules.

### Pre-deploy checklist

1. `npm ci && npm run build` succeeds.
2. `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are set for the target
   environment (they are embedded at build time, not read at runtime).
3. Supabase Auth redirect URLs allow the production domain.
4. Deep links such as `/jobs/<id>` load directly after deploy.
5. The browser console shows no CSP violations on `/`, `/jobs`, and
   `/mobile`.

## CI Pipeline

GitHub Actions runs on every push and PR to `main`:

1. `npm ci`
2. `npm run format:check`
3. `npm run lint -- --max-warnings=0`
4. `npm test`
5. `npm audit --audit-level=high`
6. `npm run build`
7. Playwright E2E (`npm run test:e2e`)
8. Coverage report uploaded as artifact (Playwright report on failure)

Actions are pinned to full commit SHAs for supply-chain safety.

## Troubleshooting

**"Missing Supabase environment variables"** — make sure `.env` exists (copy from
`.env.example`) and holds valid `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` values.

**"Table does not exist"** — run the SQL files in the order listed in
[`SQL_VERIFICATION.md`](SQL_VERIFICATION.md).

**Authentication errors** — re-apply the RLS policies from `migrations/` and
`supabase/migrations/` in the same order.
