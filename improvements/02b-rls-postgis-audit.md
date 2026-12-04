# RLS & PostGIS Audit Report

**Date:** 2026-08-18
**Scope:** Supabase RLS enforcement in service layer + distance filtering optimization

---

## Critical Findings Fixed

### 1. `resumes` table — NO RLS (Critical)

**Before:** The `resumes` table created in `phase1-setup.sql` had **no RLS enabled**. Any authenticated user could read, modify, or delete any other user's resumes.

**Fix:** `migrations/rls-hardening-postgis.sql` enables RLS with four policies:

- `SELECT`: `auth.uid() = candidate_id`
- `INSERT`: `auth.uid() = candidate_id`
- `UPDATE`: `auth.uid() = candidate_id`
- `DELETE`: `auth.uid() = candidate_id`

**Code hardening:** `resumeService.getResumes(candidateId)` and `getPrimaryResume(candidateId)` now accept an optional `candidateId` parameter for defense-in-depth filtering. Callers updated:

- `src/hooks/useResumes.js` — passes `user.id`
- `src/pages/JobDetail.jsx` — passes `user.id`

### 2. `saved_searches` table — NO RLS (Critical)

**Before:** The `saved_searches` table had **no RLS enabled**. Any authenticated user could read, modify, or delete any other user's saved searches.

**Fix:** `migrations/rls-hardening-postgis.sql` enables RLS with four policies matching the same pattern as resumes.

---

## High Findings Fixed

### 3. Employers can't view own inactive jobs

**Before:** The only SELECT policy on `jobs` was `"Anyone can view active jobs" USING (is_active = true)`. Employers couldn't see their own deactivated jobs in the dashboard or analytics.

**Fix:** Added `"Employers can view own jobs" FOR SELECT USING (auth.uid() = employer_id)`. This lets employers see all their own jobs (active + inactive) while the existing policy still restricts public visibility to active jobs only.

### 4. JS-side distance filtering (Performance)

**Before:** `jobService.getJobs()` used a JavaScript Haversine formula to filter by distance **after** fetching all matching rows from the database. This was inefficient (fetches more data than needed) and returned incorrect `total` counts.

**Fix:** Replaced with a PostGIS `nearby_jobs()` RPC function (`migrations/nearby_jobs_rpc.sql`) that:

- Uses `ST_DWithin()` on geography types for accurate great-circle distance
- Returns `distance_miles` per job for display
- Handles pagination server-side
- Uses a GiST spatial index for performance
- Correctly returns only jobs within the radius

**Code change:** `jobService.js` — removed `calculateDistance()` and `toRad()`, added `getNearbyJobs()` method that calls the RPC. `getJobs()` now delegates to `getNearbyJobs()` when distance filters are present.

---

## RLS Policy Summary (All Tables)

| Table                  | RLS Enabled | SELECT             | INSERT        | UPDATE        | DELETE        |
| ---------------------- | ----------- | ------------------ | ------------- | ------------- | ------------- |
| `profiles`             | ✅          | own                | own           | own           | —             |
| `jobs`                 | ✅          | active + own (new) | employer owns | employer owns | employer owns |
| `favorites`            | ✅          | own                | own           | —             | own           |
| `applications`         | ✅          | own + employer     | own           | employer      | —             |
| `companies`            | ✅          | all                | own           | own           | own           |
| `application_timeline` | ✅          | own + employer     | —             | —             | —             |
| `resumes`              | ✅ (new)    | own                | own           | own           | own           |
| `saved_searches`       | ✅ (new)    | own                | own           | own           | own           |

---

## Migration Files

1. `migrations/rls-hardening-postgis.sql` — RLS fixes + PostGIS extension + spatial index
2. `migrations/nearby_jobs_rpc.sql` — `nearby_jobs()` RPC function

**Run order:** `rls-hardening-postgis.sql` first, then `nearby_jobs_rpc.sql`.

---

## Remaining Considerations

- **`incrementViewCount()`** uses `SECURITY DEFINER` RPC — verify the function exists in your Supabase project and is appropriately scoped.
- **`search_jobs()` RPC** uses `SECURITY DEFINER` — ensure it only returns active jobs (verified: it does).
- **Storage policies** for `resumes` and `companies` buckets are in `storage-setup.sql` — these correctly use `auth.uid()::text = (storage.foldername(name))[1]` to restrict uploads/deletes to the owning user.
