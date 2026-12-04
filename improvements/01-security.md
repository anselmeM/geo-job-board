# Security Improvements

## #1 — Sanitize innerHTML in JobMap popups

**Priority:** 🔴 High  
**File:** `src/components/JobMap.jsx`  
**Problem:** Line 68 uses `innerHTML` to render job data. While the popup content is built with `textContent` for most fields, the HTML scaffold itself is injected raw. If Supabase data contains malicious HTML, it could execute.
**Fix:** Use `textContent` for all dynamic values (already partially done) and remove `innerHTML` in favor of DOM construction, or use a sanitizer like DOMPurify.

---

## #2 — Audit & enforce Supabase RLS in code

**Priority:** 🔴 High  
**Files:** `src/hooks/useJobs.js` (lines 116, 130), all services  
**Problem:** `useSavedJobs` and `useAppliedJobs` query `favorites` and `applications` directly without RLS awareness. If RLS policies are misconfigured, data leaks are possible.
**Fix:**

- Ensure all Supabase tables have proper RLS policies
- Add `.eq('candidate_id', user.id)` filters consistently
- Document RLS policy requirements in README

---

## #3 — Rate-limit / debounce geocoding calls

**Priority:** 🔴 High  
**Files:** `src/services/jobService.js` (geocodingService), `src/pages/JobSearch.jsx`, `src/pages/CreateJob.jsx`  
**Problem:** Nominatim API has a 1 req/sec policy. No debouncing exists.
**Fix:**

- Add debounce utility (300-500ms)
- Cache geocoding results to avoid repeat calls
- Add rate limiter in geocodingService

---

## #4 — Replace `prompt()` with proper modal

**Priority:** 🟡 Medium  
**File:** `src/pages/JobSearch.jsx` (line 46)  
**Problem:** `window.prompt()` is used to name saved searches. Blocks UI, looks unprofessional, no validation.
**Fix:** Create a reusable `SaveSearchModal` component with proper form, validation, and toast feedback.

---

## #5 — Add CSP headers / external resource audit

**Priority:** 🟢 Low  
**Files:** `src/components/JobMap.jsx`, `index.html`  
**Problem:** Leaflet loads marker images from `cdnjs.cloudflare.com`. No CSP configured.
**Fix:**

- Audit all external resource URLs
- Add CSP meta tag or configure in deployment
- Consider self-hosting Leaflet marker assets
