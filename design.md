# Geo Job Board - Phase 1 Technical Design

## UI Design System — Editorial Atlas

The product uses one visual language across desktop and mobile, with a
map-first, editorial feel.

### Direction

- **Editorial atlas:** warm paper and ink, hairline rules, generous white
  space, and one vermilion accent. Avoids the generic rounded-card + shadow
  dashboard look.
- **Desktop:** light-first with a full dark mode.
- **Mobile (`/mobile`):** dark-first to suit the map and on-the-go use, but
  shares the type system, accent, spacing, and component shapes.

### Typography

| Role    | Family           | Usage                                     |
| ------- | ---------------- | ----------------------------------------- |
| Display | Instrument Serif | `h1`, landing headlines, section headings |
| UI/body | Instrument Sans  | Body copy, controls, navigation           |
| Labels  | JetBrains Mono   | Kickers, metadata, coordinates, statuses  |

Fonts load from Google Fonts in `index.html`. Any new origin must be added to
the CSP in `index.html`, `public/_headers`, and `vercel.json`.

### Color tokens

Tokens live in `src/index.css` under `@theme` and drive Tailwind utilities.

- **Primary (vermilion):** CTAs, links, active states, map pins.
  Use `primary-600` for white text; `primary-700` for text on paper.
- **Secondary (warm neutrals):** `secondary-50` paper, `secondary-900/950`
  ink, `secondary-200/300` hairlines, `secondary-500/600` muted copy.
- **Accent (ochre):** hybrid/pending statuses and secondary highlights.
  `accent-600` is the accessible text shade on light surfaces.

Dark mode remaps the legacy utility classes in `index.css` (`.dark .bg-white`,
`.dark .text-secondary-*`, inputs, borders). Add a mapping when introducing a
new token-based utility that must work in both themes.

### Shape and spacing

- Cards use `rounded-2xl` with a `border-secondary-200` hairline; shadows are
  reserved for overlays and hover states.
- Primary actions and filters are pill-shaped (`rounded-full`).
- Inputs use `rounded-xl`, white/ink surfaces, and the accent focus ring.
- Section rhythm: mono kicker, serif heading, comfortable body copy, then
  content. Avoid stacking more than one heading treatment per block.

### Component patterns

- **Page header:** mono uppercase kicker, serif heading, short lead.
- **Job card:** serif-free title, mono job-type badge, meta row, hover accent.
- **Status pills:** mono uppercase, tinted background plus inset ring.
- **Empty states:** dashed border, centered copy, one text link.
- **Toasts:** ink for info/success, vermilion for errors.
- **Skeletons:** keep the `animate-pulse` class (tests rely on it).

### Maps

- Desktop `JobMap` uses OpenStreetMap tiles and cluster markers.
- Mobile `DiscoveryMap` uses keyless OSM tiles with the `.dark-map-tiles`
  CSS filter, plus CSS-drawn pins (`.mobile-map-pin`); no external marker
  images or tile API keys.
- Leaflet is contained in its own stacking context (`isolation: isolate`) so
  app chrome and the mobile drawer stay above map panes.

### Accessibility

- Target WCAG 2.2 AA contrast (4.5:1 for body text). Verify new token pairs.
- Keep visible focus rings (global `:focus-visible` rule).
- Motion respects `prefers-reduced-motion`.
- Tests cover axe on the landing page, navbar, job search, and job form.
  Chat/onboarding tests use stable test ids rather than color classes.

---

## Architecture Overview

```mermaid
flowchart TB
    subgraph Frontend["FRONTEND (React)"]
        subgraph Pages
            CompanyProfile["Company Profile Page"]
            EmployerDashboard["Employer Dashboard"]
            JobAnalytics["Job Analytics Page"]
            CandidateApplications["Candidate Applications"]
            JobSearch["Job Search Page"]
        end
        subgraph Components
            CompanyForm["Company Form"]
            AnalyticsCharts["Charts (Recharts)"]
            ApplicationTimeline["Timeline"]
            ResumeUploader["Resume Uploader"]
            SearchAutocomplete["Search Autocomplete"]
        end
        subgraph Services
            companyService["companyService.js"]
            analyticsService["analyticsService.js"]
            resumeService["resumeService.js"]
            searchService["searchService.js"]
        end
    end

    subgraph Backend["BACKEND (Supabase)"]
        DB[(PostgreSQL)]
        Storage[(Storage)]
        Auth[(Auth)]
    end

    Frontend --> Backend
```

---

## Database Schema

### New Tables

```sql
-- Companies table
CREATE TABLE companies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employer_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  logo_url TEXT,
  description TEXT,
  website TEXT,
  size TEXT,
  industry TEXT[],
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Application timeline events
CREATE TABLE application_timeline (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id UUID NOT NULL REFERENCES applications(id) ON DELETE CASCADE,
  status TEXT NOT NULL CHECK (status IN ('pending', 'viewed', 'accepted', 'rejected')),
  note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Candidate resumes
CREATE TABLE resumes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  candidate_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  filename TEXT NOT NULL,
  storage_path TEXT NOT NULL,
  is_primary BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Saved searches
CREATE TABLE saved_searches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  candidate_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  search_query JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Add company_id to jobs table
ALTER TABLE jobs ADD COLUMN company_id UUID REFERENCES companies(id);

-- Add resume_id to applications table
ALTER TABLE applications ADD COLUMN resume_id UUID REFERENCES resumes(id);
```

### RLS Policies

```sql
-- Companies: only owner can read/write
ALTER TABLE companies ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Owners can manage company"
  ON companies FOR ALL
  USING (auth.uid() = employer_id);

-- Application timeline: candidate can read own, employer can read for their jobs
CREATE POLICY "Candidates see own timeline"
  ON application_timeline FOR SELECT
  USING (
    application_id IN (
      SELECT id FROM applications WHERE candidate_id = auth.uid()
    )
  );

CREATE POLICY "Employers see timeline for their jobs"
  ON application_timeline FOR SELECT
  USING (
    application_id IN (
      SELECT a.id FROM applications a
      JOIN jobs j ON a.job_id = j.id
      WHERE j.employer_id = auth.uid()
    )
  );

-- Resumes: only owner can manage
ALTER TABLE resumes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Owners manage resumes"
  ON resumes FOR ALL
  USING (auth.uid() = candidate_id);

-- Saved searches: only owner can manage
ALTER TABLE saved_searches ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Owners manage saved searches"
  ON saved_searches FOR ALL
  USING (auth.uid() = candidate_id);
```

### Storage Bucket

```sql
-- Create resumes bucket
INSERT INTO storage.buckets (id, name, public)
VALUES ('resumes', 'resumes', true);

-- Policy for resumes storage
CREATE POLICY "Candidates upload own resumes"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'resumes'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );
```

---

## API Contracts

### Company Service

```typescript
interface CompanyService {
  // Queries
  getCompanyByEmployer(employerId: string): Promise<Company | null>
  getCompanyById(id: string): Promise<Company | null>

  // Mutations
  createCompany(data: CreateCompanyInput): Promise<Company>
  updateCompany(id: string, data: UpdateCompanyInput): Promise<Company>
  deleteCompany(id: string): Promise<void>
  uploadLogo(file: File): Promise<string>
}

interface CreateCompanyInput {
  name: string
  description?: string
  website?: string
  size?: string
  industry?: string[]
}

interface Company {
  id: string
  employer_id: string
  name: string
  logo_url: string | null
  description: string | null
  website: string | null
  size: string | null
  industry: string[] | null
  created_at: string
  updated_at: string
}
```

### Analytics Service

```typescript
interface AnalyticsService {
  getJobAnalytics(jobId: string): Promise<JobAnalytics>
  getEmployerAnalytics(employerId: string): Promise<EmployerAnalytics>
  getViewsTimeline(jobId: string, period: 'week' | 'month'): Promise<TimelineData[]>
  getApplicationTimeline(applicationId: string): Promise<TimelineEvent[]>
}

interface JobAnalytics {
  totalViews: number
  uniqueViews: number
  applicationCount: number
  conversionRate: number
  viewsOverTime: TimelineData[]
  candidateLocations: LocationData[]
}

interface ApplicationTimeline {
  applicationId: string
  events: TimelineEvent[]
}
```

### Resume Service

```typescript
interface ResumeService {
  // Queries
  getResumes(): Promise<Resume[]>
  getPrimaryResume(): Promise<Resume | null>

  // Mutations
  uploadResume(file: File): Promise<Resume>
  deleteResume(id: string): Promise<void>
  setPrimaryResume(id: string): Promise<void>
  attachToApplication(applicationId: string, resumeId: string): Promise<void>
}

interface Resume {
  id: string
  candidate_id: string
  filename: string
  storage_path: string
  is_primary: boolean
  created_at: string
}
```

### Search Service

```typescript
interface SearchService {
  // Full-text search
  searchJobs(query: string, filters?: JobFilters): Promise<Job[]>

  // Autocomplete
  getSuggestions(partial: string): Promise<string[]>

  // Saved searches
  getSavedSearches(): Promise<SavedSearch[]>
  saveSearch(name: string, query: JobFilters): Promise<SavedSearch>
  deleteSavedSearch(id: string): Promise<void>
  runSavedSearch(id: string): Promise<Job[]>
}

interface SavedSearch {
  id: string
  candidate_id: string
  name: string
  search_query: JobFilters
  created_at: string
}
```

---

## Component Hierarchy

```
App
├── AuthProvider
│   └── Router
│       ├── PublicRoutes
│       │   ├── LandingPage (/)
│       │   ├── LoginPage (/login)
│       │   └── RegisterPage (/register)
│       │
│       └── ProtectedRoutes
│           ├── Navbar
│           │
│           ├── EmployerRoutes
│           │   ├── CompanyProfilePage (/company)
│           │   │   ├── CompanyLogoUploader
│           │   │   └── CompanyForm
│           │   │
│           │   ├── EmployerDashboard (/employer/jobs)
│           │   │   ├── JobListWithAnalytics
│           │   │   ├── JobCardWithStats
│           │   │   └── AnalyticsButton → JobAnalyticsPage
│           │   │
│           │   └── JobAnalyticsPage (/employer/jobs/:id/analytics)
│           │       ├── ViewsChart (Recharts)
│           │       ├── ApplicationsChart
│           │       └── LocationMap
│           │
│           ├── CandidateRoutes
│           │   ├── CandidateDashboard (/dashboard)
│           │   │   ├── ApplicationList
│           │   │   │   └── ApplicationCard
│           │   │   │       └── ApplicationTimeline
│           │   │   └── ResumeSection
│           │   │       └── ResumeUploader
│           │   │
│           │   ├── JobSearchPage (/jobs)
│           │   │   ├── SearchInput
│           │   │   │   └── SearchAutocomplete
│           │   │   ├── FilterPanel
│           │   │   ├── JobList
│           │   │   └── MapView
│           │   │
│           │   └── SavedSearchesPage (/saved-searches)
│           │       └── SavedSearchList
```

---

## State Management

### CompanyContext

```typescript
interface CompanyState {
  company: Company | null
  loading: boolean
  error: string | null
}

interface CompanyActions {
  fetchCompany: () => Promise<void>
  createCompany: (data: CreateCompanyInput) => Promise<void>
  updateCompany: (id: string, data: UpdateCompanyInput) => Promise<void>
  uploadLogo: (file: File) => Promise<void>
}
```

### AnalyticsContext

```typescript
interface AnalyticsState {
  jobAnalytics: JobAnalytics | null
  employerAnalytics: EmployerAnalytics | null
  loading: boolean
  error: string | null
}

interface AnalyticsActions {
  fetchJobAnalytics: (jobId: string) => Promise<void>
  fetchEmployerAnalytics: () => Promise<void>
}
```

### ResumeContext

```typescript
interface ResumeState {
  resumes: Resume[]
  primaryResume: Resume | null
  loading: boolean
  uploading: boolean
  error: string | null
}

interface ResumeActions {
  fetchResumes: () => Promise<void>
  uploadResume: (file: File) => Promise<void>
  deleteResume: (id: string) => Promise<void>
  setPrimary: (id: string) => Promise<void>
}
```

---

## Data Flow

### Company Profile Creation

1. Employer navigates to /company page
2. If no company exists, show create form
3. Employer fills form and optionally uploads logo
4. Logo uploaded to Supabase Storage first
5. Company record created in database
6. Employer can now link company to new jobs

### Job Analytics Display

1. Employer clicks "Analytics" on job in dashboard
2. Fetch job analytics data from database
3. Aggregate view counts by time period
4. Render charts using Recharts
5. Display key metrics (total views, applications, conversion)

### Application Timeline

1. Candidate views their applications
2. Fetch timeline events for each application
3. Sort events chronologically
4. Render vertical timeline component
5. Show status change events with timestamps

### Resume Upload

1. Candidate navigates to profile/resumes
2. Selects file (PDF or DOCX, max 5MB)
3. Client validates file type and size
4. Upload to Supabase Storage bucket
5. Create resume record in database
6. Optionally set as primary resume

### Full-Text Search

1. User types in search input
2. Debounce input (300ms)
3. Send full-text search query to Supabase
4. Use PostgreSQL `to_tsvector` and `ts_rank`
5. Return ranked results
6. Show autocomplete suggestions if query partial

---

## Full-Text Search Implementation

### Database Functions

```sql
-- Create index for full-text search
CREATE INDEX jobs_search_idx ON jobs
USING GIN (to_tsvector('english',
  COALESCE(title, '') || ' ' ||
  COALESCE(description, '') || ' ' ||
  COALESCE(company_name, '') || ' ' ||
  COALESCE(location_city, '') || ' ' ||
  COALESCE(location_country, '')
));

-- Search function
CREATE OR REPLACE FUNCTION search_jobs(
  search_query TEXT,
  filters JSONB DEFAULT '{}'
)
RETURNS TABLE (
  id UUID,
  title TEXT,
  company_name TEXT,
  location_city TEXT,
  job_type TEXT,
  salary_min INTEGER,
  salary_max INTEGER,
  created_at TIMESTAMPTZ,
  rank REAL
)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT
    j.id,
    j.title,
    j.company_name,
    j.location_city,
    j.job_type,
    j.salary_min,
    j.salary_max,
    j.created_at,
    ts_rank(
      to_tsvector('english',
        COALESCE(j.title, '') || ' ' ||
        COALESCE(j.description, '') || ' ' ||
        COALESCE(j.company_name, '')
      ),
      plainto_tsquery('english', search_query)
    ) as rank
  FROM jobs j
  WHERE j.is_active = true
    AND (
      search_query IS NULL
      OR search_query = ''
      OR to_tsvector('english',
        COALESCE(j.title, '') || ' ' ||
        COALESCE(j.description, '') || ' ' ||
        COALESCE(j.company_name, '')
      ) @@ plainto_tsquery('english', search_query)
    )
  ORDER BY rank DESC, j.created_at DESC;
END
$$;
```

---

## Key Dependencies

| Package        | Purpose          | Version |
| -------------- | ---------------- | ------- |
| recharts       | Analytics charts | ^2.x    |
| date-fns       | Date formatting  | ^3.x    |
| react-dropzone | File upload UI   | ^14.x   |

---

## Environment Variables

No new environment variables required for Phase 1.

---

## Implementation Notes

1. **Company Logo:** Use Supabase Storage with public bucket
2. **Charts:** Use Recharts for line/bar charts in analytics
3. **Timeline:** Custom vertical timeline component with icons
4. **Search:** Implement PostgreSQL full-text search with ranking
5. **Debouncing:** Use 300ms debounce for search input
6. **File Validation:** Client-side validation before upload
