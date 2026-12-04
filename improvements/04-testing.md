# Testing Improvements

## #18 — Add page-level integration tests

**Priority:** 🟡 Medium  
**Scope:** All 16 pages in `src/pages/`  
**Problem:** Zero test files for any page component. Only components and services are tested.
**Fix:** Add tests for key user flows:

- `Login.test.jsx` — form submission, error display, navigation
- `JobSearch.test.jsx` — filter rendering, job list display, map toggle
- `CreateJob.test.jsx` — form validation, geocoding, submission
- `Dashboard.test.jsx` — role-based content rendering
- `JobDetail.test.jsx` — job data display, apply button

---

## #19 — Add hook tests (renderHook)

**Priority:** 🟡 Medium  
**File:** `src/hooks/useJobs.js`  
**Problem:** 13 hooks with zero tests.
**Fix:** Create `src/hooks/useJobs.test.js` using `renderHook` from Testing Library:

- Test query key structure
- Test enabled/disabled states
- Test mutation invalidation
- Mock Supabase client

---

## #20 — Add E2E tests (Playwright)

**Priority:** 🟡 Medium  
**Scope:** Critical user journeys  
**Problem:** No end-to-end testing for a complex app with auth, maps, forms.
**Fix:** Install Playwright and add tests for:

- Auth flow: register → login → dashboard
- Job search: filter → view → apply
- Employer flow: create job → view analytics
- Map interaction: click marker → view details

---

## #21 — Add accessibility tests (jest-axe)

**Priority:** 🟢 Low  
**Scope:** All components  
**Problem:** No a11y testing. Map interactions, forms, and navigation likely have issues.
**Fix:**

- Install `jest-axe`
- Add `toHaveNoViolations()` to existing component tests
- Audit keyboard navigation in interactive components
