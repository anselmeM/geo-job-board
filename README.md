# GeoJobs — Geographic Job Board

Find jobs by location. An interactive job board with map-based searching, location-aware filtering, and full application tracking.

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | React 19 + Vite 8 |
| Styling | Tailwind CSS 4 |
| Maps | Leaflet + react-leaflet + marker clusters |
| Icons | Lucide React |
| Backend | Supabase (PostgreSQL + Auth + Storage) |
| Data fetching | TanStack Query (React Query v5) |
| State | React Context (auth) + React Query (server state) |
| Testing | Vitest + Testing Library |
| CI/CD | GitHub Actions |
| Linting | ESLint 9 + eslint-plugin-react |
| Git hooks | Husky + lint-staged + commitlint |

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
3. Run `supabase-tables.sql` (if additional tables needed)
4. Run `migrations/phase1-setup.sql` (companies, resumes, saved_searches, timeline, full-text search)

```bash
npm run dev        # Start dev server (http://localhost:5173)
```

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start Vite dev server |
| `npm run build` | Production build |
| `npm run preview` | Preview production build |
| `npm run lint` | Run ESLint (0 warnings, 0 errors target) |
| `npm test` | Run 234 tests (vitest) |
| `npm run test:watch` | Run tests in watch mode |
| `npm run test:coverage` | Run tests with coverage report (90% target) |

## Environment Variables

| Variable | Description |
|---|---|
| `VITE_SUPABASE_URL` | Your Supabase project URL |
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
│   ├── ApplicationTimeline.jsx
│   ├── ErrorBoundary.jsx
│   ├── JobMap.jsx
│   ├── Navbar.jsx
│   ├── ProtectedRoute.jsx
│   ├── ResumeUploader.jsx
│   ├── SavedSearchList.jsx
│   ├── SearchAutocomplete.jsx
│   └── SimpleLineChart.jsx
├── contexts/
│   └── AuthContext.jsx   # Auth state provider
├── hooks/
│   └── useJobs.js         # TanStack Query hooks (jobs, company, analytics, resumes)
├── lib/
│   └── supabase.js        # Supabase client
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
├── services/             # API layer (Supabase calls)
│   ├── jobService.js
│   ├── companyService.js
│   ├── analyticsService.js
│   ├── resumeService.js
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

| Path | Page | Auth |
|---|---|---|
| `/` | Landing | Public |
| `/login` | Login | Public |
| `/register` | Register | Public |
| `/forgot-password` | ForgotPassword | Public |
| `/reset-password` | ResetPassword | Public |
| `/jobs` | JobSearch | Public |
| `/jobs/:id` | JobDetail | Public |
| `/dashboard` | Dashboard | Protected |
| `/saved` | CandidateDashboard | Candidate |
| `/mobile` | MobileCandidate | Candidate |
| `/profile` | Profile | Protected |
| `/jobs/new` | CreateJob | Employer |
| `/jobs/:id/edit` | EditJob | Employer |
| `/employer/jobs` | EmployerDashboard | Employer |
| `/employer/jobs/:id/analytics` | JobAnalytics | Employer |
| `/company` | CompanyProfile | Employer |

## Database Schema

### Core Tables

| Table | Purpose | RLS |
|---|---|---|
| `profiles` | User profiles (id, email, role) | Owned by user |
| `jobs` | Job postings with lat/lng | Employer owns; all can view active |
| `applications` | Job applications with status | Candidate/employer view |
| `favorites` | Saved/favorited jobs | Candidate manages |

### Phase 1 Tables (`migrations/phase1-setup.sql`)

| Table | Purpose |
|---|---|
| `companies` | Employer company profiles with logo |
| `application_timeline` | Status change events per application |
| `resumes` | Candidate resume uploads (PDF/DOCX) |
| `saved_searches` | Saved search filters with JSONB query |
| `search_jobs()` | PostgreSQL full-text search function |

### Storage Buckets

- `resumes` — Candidate resume files (PDF, DOC, DOCX, max 5MB)
- `companies` — Company logo images (PNG, JPG, SVG)

## Testing

- **234 tests** across 19 test files
- **90% line coverage** overall
- Services: 87% | Components: 95% | Mobile components: 95%
- Framework: Vitest + Testing Library
- Coverage: `npm run test:coverage`

Run a single test file: `npm test -- path/to/file.test.js`

## Git Hooks

Pre-commit: `eslint --fix --max-warnings=0` runs on staged JS/JSX files.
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

## CI Pipeline

GitHub Actions runs on every push and PR to `main`:
1. `npm ci`
2. `npm run lint`
3. `npm test`
4. `npm run build`
5. Coverage report uploaded as artifact
