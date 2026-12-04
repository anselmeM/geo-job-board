# Architecture & Code Quality Improvements

## #6 — Split useJobs.js into focused hook files

**Priority:** 🟡 Medium  
**File:** `src/hooks/useJobs.js` (143 lines, 13 hooks)  
**Problem:** Single file contains hooks for jobs, companies, analytics, resumes, and saved items. Hard to navigate and test independently.
**Fix:** Split into:

- `src/hooks/useJobs.js` — job CRUD hooks
- `src/hooks/useCompany.js` — company hooks
- `src/hooks/useAnalytics.js` — analytics hooks
- `src/hooks/useResumes.js` — resume hooks
- `src/hooks/useApplications.js` — saved jobs, applied jobs

---

## #7 — Move direct Supabase calls into service layer

**Priority:** 🟡 Medium  
**File:** `src/hooks/useJobs.js` (lines 116-143)  
**Problem:** `useSavedJobs` and `useAppliedJobs` call `supabase.from(...)` directly, bypassing the service layer pattern used everywhere else.
**Fix:** Create methods in `jobService.js` or a new `applicationService.js`:

- `jobService.getSavedJobs(candidateId)`
- `jobService.getAppliedJobs(candidateId)`

---

## #8 — Add TypeScript (incremental migration)

**Priority:** 🟢 Low  
**Scope:** Entire codebase  
**Problem:** Plain JSX with no type safety. Complex data shapes (jobs, filters, analytics) are error-prone.
**Fix:** Incremental migration:

1. Add `tsconfig.json` and rename `.js` → `.ts` for services/utils first
2. Add types for Supabase responses
3. Migrate hooks, then components, then pages

---

## #9 — Extract shared form components

**Priority:** 🟡 Medium  
**Files:** `src/pages/Login.jsx`, `Register.jsx`, `CreateJob.jsx`, `EditJob.jsx`  
**Problem:** Each page implements its own input, label, error display pattern. Lots of duplication.
**Fix:** Create:

- `src/components/ui/FormField.jsx` — label + input + error
- `src/components/ui/SelectField.jsx` — label + select + error
- `src/components/ui/FormError.jsx` — error banner

---

## #10 — Centralize error handling pattern

**Priority:** 🟡 Medium  
**Scope:** All services and pages  
**Problem:** Inconsistent error handling — some throw, some console.error, some swallow.
**Fix:**

- Services should always throw typed errors
- Create `src/utils/errors.js` with custom error classes
- Add a global error handler hook `useErrorHandler`

---

## #11 — Move geocodingService to own file

**Priority:** 🟢 Low  
**File:** `src/services/jobService.js` (lines 148-169)  
**Problem:** `geocodingService` is exported from `jobService.js` but has nothing to do with job CRUD.
**Fix:** Move to `src/services/geocodingService.js` with caching and rate limiting built in.
