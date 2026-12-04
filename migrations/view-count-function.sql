-- increment_job_view_count() RPC Function
-- Run AFTER supabase-schema.sql (needs the jobs table)
--
-- Called by src/services/jobService.js incrementViewCount() whenever a
-- candidate opens a job detail page.
--
-- SECURITY DEFINER because candidates and anon have no UPDATE rights on
-- jobs (RLS: employers manage their own rows), so the increment must be
-- able to bump any active job's counter.  Only the single column is
-- touched, and the search path is pinned so the DEFINER function cannot
-- be used to reach objects in a hijacked schema.

CREATE OR REPLACE FUNCTION public.increment_job_view_count(job_id UUID)
RETURNS VOID
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  UPDATE public.jobs
     SET view_count = COALESCE(view_count, 0) + 1
   WHERE id = job_id
     AND is_active = true;
$$;

-- Only signed-in users trigger view counting (job detail page requires
-- auth), so anon is deliberately not granted.
GRANT EXECUTE ON FUNCTION public.increment_job_view_count TO authenticated;
