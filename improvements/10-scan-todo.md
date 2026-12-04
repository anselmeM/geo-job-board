# Codebase Scan — To-Do List

Generated from a full scan (lint, tests, coverage, build, npm audit, code review, security/RLS review).
Baseline at scan time: lint clean · 254/254 tests pass · build OK (1.5s) · coverage 69.6% stmts / 62.3% branches · 18 npm vulnerabilities.

> **Status: ✅ all Critical, High, Medium and Low items are fixed** — see [Done](#done) for verification results. The only remaining item is the roadmap feature work (TypeScript/SSR/Storybook), deliberately out of scope.

Priority legend: 🔴 Critical · 🟠 High · 🟡 Medium · 🟢 Low

---

## 🔴 Critical — Fix first

- [x] **E2E tests crash on fresh clone** — `playwright.config.js:5` does `readFileSync('.env')` with no guard → `ENOENT` (verified). Guard with `existsSync` + fallback, then **add `test:e2e` to CI** (not run anywhere today).
- [x] **18 npm vulnerabilities** (1 critical `cross-spawn` command injection, 12 high incl. `react-router`, `vite`, `postcss`, `undici`) — run `npm audit fix`, re-verify lint + tests.
- [x] **RLS gap: `application_timeline` has only SELECT policies** (`migrations/phase1-setup.sql:64-80`) while `create_application_timeline_event` trigger (`:83-100`) is SECURITY _invoker_ → employer status updates attempt an INSERT with no INSERT policy → runtime denial. Add INSERT policy (or make trigger `SECURITY DEFINER` + `SET search_path`).
- [x] **Resumes bucket is public-read** (`migrations/storage-setup.sql:10-23`, `public=true`) → resume PII readable by anon with a URL. Make private + signed URLs; add owner-only SELECT/UPDATE policies.
- [x] **Silent errors / unhandled rejections:**
  - [x] `src/pages/Profile.jsx:22-37` — `try/finally` with **no `catch`** (verified): failed save shows nothing.
  - [x] `src/pages/JobDetail.jsx:99-109` — `checkFavorite`/`checkApplied` no try/catch; apply failure shows **no user-facing error**.
  - [x] `src/components/Navbar.jsx:13-17`, `src/pages/MobileCandidate.jsx:221` — `signOut()` unhandled rejection.
  - [x] `src/contexts/AuthContext.jsx:14-22` — `getSession()` no `.catch`; `:71-75` profile insert error ignored.
  - [x] `src/components/SaveSearchModal.jsx` — double-catch makes modal close as if save succeeded when it failed (`JobSearch.jsx:93-96` swallows first).
  - [x] `src/services/geocodingService.js:25-28` — `fetch` without `response.ok` check.
  - [x] `src/components/mobile/DiscoveryMap.jsx:15-17` — dynamic import with no `.catch` → infinite spinner on chunk failure.

---

## 🟠 High — Security & CI hardening

- [x] **CSP tightened** — `index.html:11` now uses `script-src 'self'` (dropped `'unsafe-inline'` + `'unsafe-eval'`). Verified empirically: JSON-LD data blocks are _not_ subject to `script-src`, and the production build emits only external module scripts. New `e2e/csp.spec.js` (4 tests) fails on any `securitypolicyviolation` across public/authenticated routes and asserts the policy stays strict.
- [x] **Security headers** — added `vercel.json` and `public/_headers` (Netlify + Cloudflare Pages, copied into `dist/`): X-Frame-Options, X-Content-Type-Options, Referrer-Policy, Permissions-Policy, HSTS, COOP/CORP, and full CSP incl. `frame-ancestors 'none'` (not expressible in a meta tag). S3+CloudFront instructions added to `README.md`.
- [x] **CI gaps** — `ci.yml` now runs `npm audit --audit-level=high`, Playwright E2E, lint with `--max-warnings=0`, and uploads the Playwright report on failure. Coverage thresholds added to `vite.config.js` (statements 68 / branches 60 / functions 63 / lines 71 — current: 69.9 / 62.7 / 65.2 / 73.2).
- [x] **`nearby_jobs` search_path pinned** — `migrations/nearby_jobs_rpc.sql` adds `SET search_path = public, postgis` to the SECURITY DEFINER function; `handle_new_user` in `supabase-schema.sql` pinned to `public` too.
- [x] **Project ref scrubbed** — `rrglnwwzhslzyvnfllpu` replaced with `<project-ref>` in `audit-report.md`, `SQL_VERIFICATION.md`, `SECURITY_CREDENTIALS_ROTATION.md`, `VERIFY_SETUP.md`.

---

## 🟡 Medium — Architecture, data, a11y

- [x] **Remove dead code** (verified: defined but never imported by app code):
  - [x] `src/utils/errors.js` (whole module), `src/components/EmptyStates.jsx`, `src/components/ApplicationTimeline.jsx` + test, `src/components/SearchAutocomplete.jsx` + test — **deleted**.
  - [x] Unused hooks: `useToggleFavorite`, `useSubmitApplication` (`JobDetail`), `useDeleteResume`, `useSetPrimaryResume` (`CandidateDashboard`) — **wired up** with toasts.
  - [x] `ResumeCard` export — **wired up** (now renders the resume rows in `CandidateDashboard`, replacing inline duplicate markup; also uses `formatPostedDate` instead of a raw `toLocaleDateString`, gained `type="button"` + `aria-label`).
  - [x] `src/components/ui/FormField.jsx` — **deleted** (unused by every page; the extracted `JobForm` has explicit label/id pairs).
- [x] **Migrate manual `useState` fetching to React Query** — saved searches in `JobSearch.jsx` (`useSavedSearches`/`useSaveSearch`/`useDeleteSavedSearch` hooks), favorite/applied status in `JobDetail.jsx` (queries + optimistic cache write in `toggleFavorite`), resumes via `useResumes`. `SearchAutocomplete` deleted.
- [x] **Extract shared `JobForm`** — new `src/components/JobForm.jsx` holds all three form sections _and_ the previously-duplicated `handleGeocode`; `CreateJob.jsx` 367→145 lines, `EditJob.jsx` 377→160. Covered by new `JobForm.test.jsx` (14 tests incl. 3 axe runs).
- [x] **Consolidate formatting duplication** — all raw `new Date(x).toLocaleDateString()` call sites (`JobCard`, `JobAnalytics` ×2, `JobDetail`, `SavedSearchList`, former `ResumeCard`) now use `utils/format` `formatPostedDate`. (`ApplicationTimeline.jsx`, the other offender, was deleted.)
- [x] **Accessibility: unassociated form labels** — `htmlFor`/`id` pairs added in `JobSearch` (7 controls + `aria-label` on the search box), `Profile` (4), `JobDetail` apply modal (2), the shared `JobForm` (13, covers CreateJob/EditJob), role-selector converted to `role="group"` + `aria-pressed` (`JobSearch` filters, `Register`). Icon-only buttons gained `aria-label`s (`Chat` ×3, `Modals` ×2, `JobSearch` ×3, `JobDetail` favorite with `aria-pressed`). Regression-guarded by new axe tests: `JobSearch.a11y.test.jsx` (renders the **real** page) + `JobForm.test.jsx`.
- [x] **Mock/placeholder data in routed pages** — `/mobile` now serves **real data**: jobs (`useJobs`), map markers (real jobs with coordinates, map centers on the first one), applications (`useCandidateApplications` incl. real `application_timeline` rows), profile stats (Applied/Saved counts). Chat has no backend → `Inbox` shows a real empty state; fake skills block removed; interview modal uses the actual application's company. `DiscoveryMap` takes jobs via props (`DiscoveryMap.test.jsx` updated to prop-driven data).
- [x] **Leftover `console.log`** — removed from `MobileCandidate.jsx`.
- [x] **Split `JobSearch.jsx`** — filter panel extracted to `src/components/JobFiltersPanel.jsx`; page is now 324 lines (was 432). `JobForm` extraction previously took `CreateJob` 367→145 and `EditJob` 377→160.
- [x] **Bypassed service layer** — new `src/services/profileService.js` (all `profiles` table access) and `src/services/authService.js` (all `supabase.auth` calls); `AuthContext.jsx` and `ResetPassword.jsx` now delegate instead of touching `lib/supabase` directly (only the services import it, alongside the other services).
- [x] **Single source of truth for DB schema** — duplicate `supabase-tables.sql` (a subset of `supabase-schema.sql`) deleted; `README.md`/`SQL_VERIFICATION.md` updated (8 files, canonical run order, additive-and-idempotent rule stated); `rls-hardening-postgis.sql` header no longer falsely claims RLS "was missing" for `resumes`/`saved_searches` (phase1 already enables it — noted as equivalent/idempotent, and the `nearby_jobs` RPC is correctly attributed to `nearby_jobs_rpc.sql`).
- [x] **Hook inconsistencies** — query-key factories added and used everywhere: `savedJobKeys`, `appliedJobKeys` (`useJobs.js`), `resumeKeys` (`useResumes.js`), `analyticsKeys` (`useAnalytics.js`), plus the existing `jobKeys`/`savedSearchKeys`. The `AuthContext` profile fetch stays context-managed **by design**: it is driven by auth-state-change events (not cacheable user data), and its data access now lives in `profileService`.
- [x] **Fix broken doc references** — `SQL_VERIFICATION.md` cited `view-count-function.sql` which didn't exist **and neither did the function it describes**: `migrations/view-count-function.sql` now created (`increment_job_view_count` SECURITY DEFINER + `SET search_path = public`, granted to `authenticated` only — the frontend calls this RPC on every job view). `VERIFY_SETUP.md` no longer links a missing `verify-database.sql`; the verification SQL is inlined instead.
- [x] **Invisible errors** (only `console.error`, no toast): `JobSearch` save/delete now toast, `JobDetail` favorite/apply toast, `CandidateDashboard` resume mutations toast, `EmployerDashboard` job delete now toasts success/failure.

---

## 🟢 Low — Polish & DX

- [x] **Prettier configured but never enforced** — `prettier` added as a devDependency (config `.prettierrc` already matched the house style); repo-wide baseline formatted (119 files), `format`/`format:check` scripts added, lint-staged now runs `prettier --write` on staged JS/JSX/JSON/MD/CSS/YAML, and CI gates on `npm run format:check`. The hook delegates to `scripts/lint-staged-task.mjs` (ESLint/Prettier Node APIs); lint-staged chunks file lists to 8,191 chars on Windows, so large commits no longer overflow the command-line limit.
- [x] **SEO** — `index.html` now has a real `<title>` ("GeoJobs — Geographic Job Board") plus static description, OG (site_name/title/description/type) and Twitter card tags for non-JS crawlers; `usePageMeta` still overrides per page at runtime. (`og:url`/canonical intentionally omitted until a production domain exists.)
- [x] **Raise test coverage** — new tests for the 0% files: `Skeletons`, `SimpleLineChart`, `BackToTop`, `ErrorBoundary`, `SaveSearchModal` (incl. the keeps-open-on-failure behavior) and `ToastContext` (type styling, 4s/6s dismissal, click-to-dismiss). Coverage 71.8/69.8/68.3/75.5 → **80.4 / 75.2 / 81.1 / 83.9**; thresholds raised to 78 / 73 / 78 / 81. (`errors.js`/`FormField`/`EmptyStates` were deleted earlier, so their 0% rows are gone.)
- [x] **Clean up stale docs** — deleted `tasks.md` (fully-completed Phase 1 checklist) and `SETUP.md` (duplicated README; its unique Troubleshooting section moved into README); superseded FAIL `audit-report.md` removed and `audit-report-v2.md` renamed to `audit-report.md` (single, current PASS report); duplicate `02-` prefix resolved (`02-rls-postgis-audit.md` → `02b-`). README itself refreshed: current test/coverage numbers, new scripts, updated architecture tree (removed deleted files, added `JobForm`/`JobFiltersPanel`/new services), Prettier in the hooks section, `format:check` in the CI list.
- [x] **Hardcoded external URLs** — all centralized in new `src/lib/externalUrls.js`: cdnjs Leaflet marker images (`JobMap`), Nominatim search endpoint (`geocodingService`), CARTO tile URL + attribution and the fallback map center (`DiscoveryMap`). Version is documented to track the `leaflet` package; keep in sync with the CSP allowlists.
- [x] **Magic numbers** — `NOMINATIM_MIN_INTERVAL_MS = 1100` (1 req/s policy + slack), `VIEWS_TIMELINE_DAYS = 14` (query + label now share one constant), `DESCRIPTION_PREVIEW_LENGTH = 160`, `MAP_FALLBACK_CENTER`.
- [x] **Pin GitHub Actions to SHA** — `actions/checkout`, `actions/setup-node`, `actions/upload-artifact` pinned to full commit SHAs (verified via `git ls-remote`), with the version in a trailing comment.
- [x] **A11y niceties** — decorative lucide icons already get `aria-hidden="true"` automatically in the installed lucide-react version (verified in its source), so no sweep needed; Navbar hamburger gained `aria-expanded`/`aria-controls` and the mobile menu is now a labeled `<nav>` behind `#mobile-menu`.
- [ ] **From `00-ROADMAP.md` (still ⬜)** — incremental TypeScript (#8), SSR for job pages (#31), Storybook (#37). _Feature work, deliberately out of scope for this cleanup._

---

## Done

- [x] **E2E `.env` guard** — `playwright.config.js` now loads `.env` only if present (`existsSync`), and injects placeholder `VITE_SUPABASE_*` into the dev-server env so the app can boot without real credentials (tests intercept all Supabase traffic anyway). `npx playwright test --list` works on a fresh clone.
- [x] **E2E added to CI** — `.github/workflows/ci.yml` now runs `npm audit --audit-level=high`, installs Chromium, runs `test:e2e`, and uploads the Playwright report on failure.
- [x] **`npm audit fix` + `vitest@latest`** — 18 vulnerabilities (1 critical, 12 high) → **0**. Re-verified: 263 unit tests pass on vitest 5.
- [x] **`application_timeline` INSERT policies** — `migrations/phase1-setup.sql` now lets candidates and employers insert timeline events for their own applications, so the SECURITY _invoker_ status-change trigger no longer hits an RLS denial.
- [x] **Resumes bucket made private** — `migrations/storage-setup.sql` sets `public=false`, replaces the world-readable SELECT policy with owner-only, and adds an owner-only UPDATE policy. `resumeService` now stores the bare object path (not a public URL), exposes `getSignedUrl()`, and `_objectPath()` handles legacy URL rows. 9 new tests.
- [x] **Error-handling sweep** — failures now surface to users via `ToastContext`:
  - `Profile.jsx` — added missing `catch` (failed save was silent)
  - `JobDetail.jsx` — wrapped `checkFavorite`/`checkApplied`; apply failure and resume-load failure now toast
  - `Navbar.jsx`, `MobileCandidate.jsx` — `signOut()` failures caught
  - `AuthContext.jsx` — `.catch` on `getSession()` (no more stuck loading screen); profile-insert errors thrown unless duplicate-key
  - `JobSearch.jsx` + `SaveSearchModal.jsx` — `doSaveSearch` rethrows so the modal no longer closes as if the save succeeded
  - `geocodingService.js` — `response.ok` check added (+1 test)
  - `DiscoveryMap.jsx` — dynamic-import `.catch` with a real error UI instead of an infinite spinner; also unmount-safe
- [x] **Removed leftover `console.log`** in `MobileCandidate.jsx` (replaced with toasts)
- [x] **Fixed broken e2e test** — `candidate.spec.js` locator was ambiguous (strict-mode violation); scoped to the navbar. Added `aria-label="Main"` to `<nav>`, which also fixes the a11y finding.
- [x] **Fixed stale test mocks** — geocoding tests now include `ok: true` like real `Response` objects.

### High items (round 2)

- [x] CSP tightened (`script-src 'self'`) + `e2e/csp.spec.js` regression guard (4 tests)
- [x] Security headers via `vercel.json` + `public/_headers`; README documents S3+CloudFront
- [x] CI: `npm audit`, E2E, `--max-warnings=0`, Playwright report artifact
- [x] Coverage thresholds in `vite.config.js`
- [x] `search_path` pinned on `nearby_jobs()` and `handle_new_user()`
- [x] Supabase project ref removed from docs

### Medium items (round 3)

- [x] Dead code deleted (`errors.js`, `EmptyStates`, `ApplicationTimeline`, `SearchAutocomplete`, `FormField`) and near-dead code wired up (`ResumeCard`, resume/favorite/application hooks)
- [x] React Query migration: saved searches, favorite/applied status, resumes
- [x] Shared `JobForm` extracted (incl. duplicated `handleGeocode`) — `CreateJob` 367→145, `EditJob` 377→160 lines
- [x] Date formatting consolidated onto `utils/format`
- [x] A11y: label associations across 6 files, role groups, icon-button `aria-label`s + new axe regression tests (incl. rendering the **real** JobSearch page — `JobSearch.test.jsx` no longer mocks itself)
- [x] `/mobile` demo data replaced with real queries + honest empty states
- [x] Missing `migrations/view-count-function.sql` created; broken doc refs fixed (`SQL_VERIFICATION.md`, `VERIFY_SETUP.md`)
- [x] Silent-failure toasts added in `EmployerDashboard` (last of the "invisible errors" item)
- [x] `JobSearch.jsx` split — filter panel extracted to `JobFiltersPanel.jsx` (432 → 324 lines)
- [x] Service layer completed — `profileService` + `authService`; `AuthContext`/`ResetPassword` no longer touch `lib/supabase`
- [x] Schema single-source — duplicate `supabase-tables.sql` deleted, docs reconciled, `rls-hardening-postgis.sql` comments corrected
- [x] Query-key factories unified across `useJobs`/`useResumes`/`useAnalytics`/`useSavedSearches`

**Bug found & fixed along the way:** `JobSearch` accumulated paged results in an effect keyed on `jobs = data?.jobs || []` — a fresh `[]` each render while the query was loading _or had failed_, causing an infinite setState loop (reproduced as a 4 GB heap OOM in jsdom; in production, `getJobs` failure would spin the tab forever). Fixed with a stable `EMPTY_JOBS` fallback and regression-covered by tests that now render the real component.

### Low items (round 4)

- [x] Prettier enforced: baseline formatted repo-wide, `format`/`format:check` scripts, lint-staged + CI gate
- [x] Static SEO meta tags in `index.html` (title/description/OG/Twitter)
- [x] Coverage pushed on the 0% files (6 new test files, +26 tests) and gates raised to 78/73/78/81
- [x] Stale docs cleaned: `tasks.md` + `SETUP.md` deleted, audit report consolidated to one PASS file, `02b-` renumber, README refreshed
- [x] External URLs centralized in `src/lib/externalUrls.js`; magic numbers named
- [x] GitHub Actions pinned to commit SHAs
- [x] Navbar hamburger `aria-expanded`/`aria-controls` + labeled mobile `<nav>` (lucide already auto-`aria-hidden`s decorative icons)

### Final verification

| Check                              | Result                                                            |
| ---------------------------------- | ----------------------------------------------------------------- |
| `npm run format:check`             | ✅ all files formatted                                            |
| `npm run lint -- --max-warnings=0` | ✅ 0 errors, 0 warnings                                           |
| `npm test`                         | ✅ 283/283 (was 254 at scan)                                      |
| `npm run test:coverage`            | ✅ thresholds pass (80.4 / 75.2 / 81.1 / 83.9; gates 78/73/78/81) |
| `npm run build`                    | ✅ 2.2s                                                           |
| `npx playwright test`              | ✅ 57/57 (53 + 4 CSP; was: crashed before config load)            |
| `npm audit`                        | ✅ 0 vulnerabilities (was 18)                                     |
