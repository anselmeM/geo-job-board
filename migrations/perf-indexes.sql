-- Covering indexes for foreign keys flagged by the Supabase performance
-- advisor (unindexed foreign keys). Idempotent: safe to re-run.

CREATE INDEX IF NOT EXISTS idx_applications_resume_id
  ON public.applications(resume_id);
CREATE INDEX IF NOT EXISTS idx_favorites_job_id
  ON public.favorites(job_id);
CREATE INDEX IF NOT EXISTS idx_jobs_company_id
  ON public.jobs(company_id);
