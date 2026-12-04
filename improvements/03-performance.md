# Performance Improvements

## #12 — Move distance filtering to PostGIS/RPC

**Priority:** 🔴 High  
**File:** `src/services/jobService.js` (lines 57-70)  
**Problem:** `getJobs()` fetches ALL active jobs from Supabase, then filters by Haversine distance in JavaScript. As the dataset grows, this wastes bandwidth and CPU.
**Fix:** Create a Supabase RPC function:

```sql
CREATE OR REPLACE FUNCTION search_jobs_nearby(
  lat float, lng float, radius_miles float
) RETURNS SETOF jobs AS $$
  SELECT * FROM jobs
  WHERE is_active = true
    AND latitude IS NOT NULL
    AND longitude IS NOT NULL
    AND ST_DWithin(
      ST_MakePoint(longitude, lat)::geography,
      ST_MakePoint(lng, lat)::geography,
      radius_miles * 1609.34
    )
$$ LANGUAGE sql STABLE;
```

Or use a simpler approach with bounding box pre-filter + Haversine in SQL.

---

## #13 — Add pagination to job listings

**Priority:** 🔴 High  
**File:** `src/services/jobService.js`, `src/pages/JobSearch.jsx`  
**Problem:** `getJobs()` returns all matching jobs. No pagination, no limit.
**Fix:**

- Add `.range(start, end)` to Supabase query
- Add "Load More" button or infinite scroll in JobSearch
- Default page size: 20 jobs
- Track total count for display

---

## #14 — Debounce search autocomplete

**Priority:** 🟡 Medium  
**File:** `src/components/SearchAutocomplete.jsx`  
**Problem:** Likely fires API calls on every keystroke.
**Fix:** Add 300ms debounce hook (`useDebounce`) before calling `searchService.getSuggestions()`.

---

## #15 — Fix fake analytics timeline data

**Priority:** 🟡 Medium  
**File:** `src/services/analyticsService.js` (lines 109-139)  
**Problem:** `getViewsTimeline()` generates random data with `Math.random()`. This is broken in production.
**Fix:**

- Create a `job_views` table with `(job_id, viewed_at, viewer_id)`
- Record views in `incrementViewCount`
- Query real aggregated data for the timeline

---

## #16 — Lazy-load Leaflet/JobMap component

**Priority:** 🟢 Low  
**File:** `src/pages/JobSearch.jsx`  
**Problem:** `JobMap` is imported statically. Leaflet is a heavy library.
**Fix:** `const JobMap = lazy(() => import('../components/JobMap'))` with Suspense fallback.

---

## #17 — Memoize/virtualize job list items

**Priority:** 🟢 Low  
**File:** `src/pages/JobSearch.jsx` (lines 312-361)  
**Problem:** Job list re-renders entirely on every filter change.
**Fix:**

- Wrap job card in `React.memo`
- For 100+ results, add `react-window` or `@tanstack/react-virtual`
