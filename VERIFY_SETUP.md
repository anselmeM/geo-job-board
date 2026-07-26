# Database Verification Guide

## Quick Verification Steps

### 1. Run the Verification Query
Copy the contents of [`verify-database.sql`](verify-database.sql) and run it in your Supabase SQL Editor. This will check:
- All 9 tables exist (profiles, jobs, favorites, applications, companies, resumes, saved_searches, application_timeline)
- All columns are properly defined
- All indexes are created
- RLS policies are in place
- Foreign key relationships
- Functions (search_jobs, get_search_suggestions, increment_job_view_count)
- Triggers (application_status_trigger, on_auth_user_created)
- Storage buckets (resumes, companies)
- Storage policies

### 2. Check Supabase Dashboard

**A. Table Editor (left sidebar)**
- Click each table to verify it exists and has data
- Expected tables:
  - [ ] profiles
  - [ ] jobs
  - [ ] applications
  - [ ] favorites
  - [ ] companies
  - [ ] resumes
  - [ ] saved_searches
  - [ ] application_timeline

**B. Storage (left sidebar)**
- Check that buckets exist:
  - [ ] resumes (5MB limit)
  - [ ] companies (2MB limit)
- Check policies for each bucket:
  - [ ] Candidates can upload own resumes
  - [ ] Anyone can view resumes
  - [ ] Candidates delete own resumes
  - [ ] Employers can upload company logos
  - [ ] Anyone can view company logos
  - [ ] Employers delete own logos

**C. Authentication (left sidebar)**
- Go to **Policies** tab
- Verify RLS policies exist for all tables

**D. API (left sidebar)**
- Check that tables appear in the Table Editor
- Verify foreign key relationships are detected

### 3. Test Functions Manually

Run these queries in SQL Editor to test:

```sql
-- Test 1: View count function
SELECT public.increment_job_view_count('00000000-0000-0000-0000-000000000000'::UUID);

-- Test 2: Search jobs function
SELECT * FROM public.search_jobs('developer', '{}'::JSONB) LIMIT 5;

-- Test 3: Search suggestions function  
SELECT * FROM public.get_search_suggestions('react');
```

### 4. Common Issues & Solutions

**Issue: "relation does not exist"**
- The table wasn't created properly
- Solution: Re-run the migration file that creates the table

**Issue: "function does not exist"**
- The function wasn't created
- Solution: Re-run the SQL file that creates the function

**Issue: Storage bucket missing**
- Solution: Run `migrations/storage-setup.sql`

**Issue: RLS policies not working**
- Check that RLS is enabled on the table
- Run: `SELECT relname, relrowsecurity FROM pg_class WHERE relkind = 'r'`

**Issue: Foreign key errors**
- Ensure referenced table exists
- Check that foreign key column data types match

### 5. What to Look For in Error Logs

In Supabase Dashboard, check:
- **Logging** section for any errors
- **Database** > **Extensions** - ensure required extensions are enabled
- **Storage** - verify buckets are properly configured

### 6. Verification Checklist

Copy this and check off each item:

```
TABLES:
[ ] profiles - stores user information with role (employer/candidate)
[ ] jobs - stores job listings with location coordinates
[ ] applications - stores job applications with status
[ ] favorites - stores candidate's saved jobs
[ ] companies - stores company profiles (Phase 1)
[ ] resumes - stores candidate resumes (Phase 1)
[ ] saved_searches - stores saved job searches (Phase 1)
[ ] application_timeline - stores application status changes (Phase 1)

INDEXES:
[ ] idx_companies_employer
[ ] idx_application_timeline_application
[ ] idx_resumes_candidate
[ ] idx_saved_searches_candidate
[ ] idx_jobs_employer
[ ] idx_jobs_location
[ ] idx_jobs_job_type
[ ] idx_jobs_is_active
[ ] idx_jobs_search (full-text search)
[ ] idx_favorites_candidate
[ ] idx_applications_job
[ ] idx_applications_candidate

FUNCTIONS:
[ ] handle_new_user - auto-creates profile on signup
[ ] increment_job_view_count - increments job view count
[ ] search_jobs - full-text job search
[ ] get_search_suggestions - autocomplete suggestions
[ ] create_application_timeline_event - auto-creates timeline events

TRIGGERS:
[ ] on_auth_user_created - fires on new user signup
[ ] application_status_trigger - fires on application status change

STORAGE BUCKETS:
[ ] resumes - public bucket, 5MB limit
[ ] companies - public bucket, 2MB limit
```

### 7. Connecting Your App

Once verified, your React app should work. The app connects to:
- URL: `https://rrglnwwzhslzyvnfllpu.supabase.co`
- Uses anon key from `.env`

Test by:
1. Starting the app: `npm run dev`
2. Try registering a new user
3. Try creating a job (as employer)
4. Try searching jobs (as candidate)