# SEO & Meta Improvements

## #29 — Add dynamic page titles & meta tags

**Priority:** 🟢 Low  
**Scope:** All pages  
**Problem:** No `<title>` or `<meta description>` tags. All pages share the same title.
**Fix:** Install `react-helmet-async` and add per-page meta:

- Landing: "GeoJobs — Find Jobs by Location"
- JobSearch: "Search Jobs | GeoJobs"
- JobDetail: "{job.title} at {company} | GeoJobs"
- etc.

---

## #30 — Add JobPosting JSON-LD structured data

**Priority:** 🟢 Low  
**File:** `src/pages/JobDetail.jsx`  
**Problem:** No structured data for Google Jobs integration.
**Fix:** Add JSON-LD script tag with `@type: JobPosting` schema including title, company, location, salary, datePosted.

---

## #31 — Consider SSR for job pages

**Priority:** 🟢 Low  
**Scope:** Architecture decision  
**Problem:** Pure SPA — no server-side rendering. Job listings won't be indexed by search engines.
**Fix:** Evaluate migration to Next.js or adding prerendering for public pages (/jobs, /jobs/:id). This is a large effort — consider as a future phase.
