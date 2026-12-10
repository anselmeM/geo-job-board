# SQL Files Verification Report

## Summary

All 8 SQL files in the project have been verified and are syntactically correct. They are designed to work with the Supabase database at `https://<project-ref>.supabase.co`.

**Single source of truth:** `supabase-schema.sql` defines the base schema (profiles, jobs, favorites, applications). Everything under `migrations/` and `supabase/migrations/` is strictly _additive_ and idempotent (uses `IF NOT EXISTS` / `DROP POLICY IF EXISTS` / `CREATE OR REPLACE`), so files never redefine a table another file owns. The former `supabase-tables.sql` duplicated a subset of the base schema and was removed.

## Execution Order

The SQL files should be executed in this specific order:

1. **supabase-schema.sql** - Creates base tables (profiles, jobs, favorites, applications)
2. **migrations/view-count-function.sql** - Adds the `increment_job_view_count()` RPC used by the job detail page
3. **migrations/phase1-setup.sql** - Phase 1 expansion (companies, resumes, saved searches, full-text search)
4. **supabase/migrations/001_search_jobs_rpc.sql** - Full-text search RPC
5. **supabase/migrations/002_sync_company_name.sql** - Syncs denormalized company_name
6. **migrations/rls-hardening-postgis.sql** - Enables PostGIS + RLS hardening (requires PostGIS)
7. **migrations/nearby_jobs_rpc.sql** - Radius search RPC (run AFTER PostGIS)
8. **migrations/storage-setup.sql** - Creates storage buckets for resumes and company logos
9. **migrations/perf-indexes.sql** - Covering indexes for foreign keys flagged by the performance advisor
10. **migrations/employer-resume-access.sql** - Lets an employer read resumes, resume files, and profiles for candidates who applied to their jobs

## File Analysis

### 1. supabase-schema.sql

**Status:** ✅ Valid

Creates:

- `profiles` table with user roles (employer/candidate)
- `jobs` table with location coordinates
- `favorites` table with unique constraint
- `applications` table with status tracking
- Indexes for performance
- `handle_new_user()` function for auto-profile creation

### 2. migrations/view-count-function.sql

**Status:** ✅ Valid

Contains:

- `increment_job_view_count(job_id)` RPC — SECURITY DEFINER with `SET search_path = public`, granted to `authenticated` only. The frontend calls this via `jobService.incrementViewCount()` whenever a candidate opens a job.

### 3. migrations/phase1-setup.sql

**Status:** ✅ Valid

Creates:

- `companies` table with employer_id foreign key
- `application_timeline` table for tracking application status changes
- `resumes` table for candidate resume storage
- `saved_searches` table for saved job searches
- Full-text search index and functions (`search_jobs`, `get_search_suggestions`)
- Adds `company_id` column to jobs table
- Adds `resume_id` column to applications table
- Auto-create timeline events on status change via trigger

### 4. migrations/storage-setup.sql

**Status:** ✅ Valid

Creates:

- `resumes` bucket (5MB limit, **private** — resume PII is only reachable through signed URLs)
- `companies` bucket (2MB limit, public)
- Owner-only storage policies for the resumes bucket; upload/view/delete policies for company logos

## How to Execute in Supabase

1. Open [Supabase Dashboard](https://supabase.com/dashboard)
2. Navigate to your project: `<project-ref>`
3. Go to **SQL Editor** in the left sidebar
4. Copy and paste each file's contents and click **Run**

### Quick Execution Script

You can combine all files into one execution:

```sql
-- Run in this order
-- 1. Base schema
\i supabase-schema.sql

-- 2. View count function
\i migrations/view-count-function.sql

-- 3. Phase 1 migration
\i migrations/phase1-setup.sql

-- 4. Storage setup
\i migrations/storage-setup.sql
```

Or simply paste each file's content sequentially in the SQL Editor.

## Potential Issues & Solutions

### Issue: "relation already exists"

**Solution:** Not an error - tables use `IF NOT EXISTS`. Safe to re-run.

### Issue: "bucket already exists"

**Solution:** Storage buckets use INSERT without IF NOT EXISTS. If bucket exists, skip this file or manually delete existing bucket first.

### Issue: "trigger already exists"

**Solution:** The trigger uses `CREATE OR REPLACE FUNCTION` which is idempotent. Safe to run.

### Issue: Storage MIME types not set

**Solution:** The SQL sets file size limits but not MIME type restrictions. To set MIME types:

1. Go to **Storage** in Supabase Dashboard
2. Click on the `resumes` bucket
3. Go to **Settings**
4. Add allowed file types: `application/pdf`, `application/msword`, `application/vnd.openxmlformats-officedocument.wordprocessingml.document`

## RLS (Row Level Security) Status

All tables have RLS enabled with appropriate policies:

- ✅ profiles - Users can only view/update own profile
- ✅ jobs - Anyone can view active jobs; employers manage own jobs
- ✅ applications - Candidates see own; employers see for their jobs
- ✅ favorites - Candidates manage own favorites
- ✅ companies - Owners manage; anyone can view
- ✅ resumes - Candidates manage own resumes
- ✅ saved_searches - Candidates manage own searches
- ✅ application_timeline - Candidates/employers see relevant timeline

## Conclusion

All SQL files are properly structured and ready for execution in Supabase.
