-- Geo Job Board - Phase 1 Database Migration
-- Run this SQL in your Supabase project's SQL Editor
-- This adds support for Company Profiles, Analytics, Application Timeline, Resumes, and Full-Text Search

BEGIN;

-- ============================================
-- COMPANIES TABLE (Phase 1)
-- ============================================

CREATE TABLE IF NOT EXISTS public.companies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  logo_url TEXT,
  description TEXT,
  website TEXT,
  size TEXT,
  industry TEXT[],
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.companies ENABLE ROW LEVEL SECURITY;

-- RLS Policies for companies
DROP POLICY IF EXISTS "Owners can manage company" ON public.companies;
CREATE POLICY "Owners can manage company" ON public.companies
  FOR ALL USING (auth.uid() = employer_id);

-- Anyone can view companies (for job listings)
DROP POLICY IF EXISTS "Anyone can view companies" ON public.companies;
CREATE POLICY "Anyone can view companies" ON public.companies
  FOR SELECT USING (true);

-- Index
CREATE INDEX IF NOT EXISTS idx_companies_employer ON public.companies(employer_id);

-- ============================================
-- ADD COMPANY_ID TO JOBS
-- ============================================

ALTER TABLE public.jobs ADD COLUMN IF NOT EXISTS company_id UUID REFERENCES public.companies(id) ON DELETE SET NULL;

-- Update existing jobs to have NULL company_id (will be linked later)

-- ============================================
-- APPLICATION TIMELINE TABLE (Phase 1)
-- ============================================

CREATE TABLE IF NOT EXISTS public.application_timeline (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id UUID NOT NULL REFERENCES public.applications(id) ON DELETE CASCADE,
  status TEXT NOT NULL CHECK (status IN ('pending', 'viewed', 'accepted', 'rejected')),
  note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.application_timeline ENABLE ROW LEVEL SECURITY;

-- RLS Policies for application timeline
DROP POLICY IF EXISTS "Candidates see own timeline" ON public.application_timeline;
CREATE POLICY "Candidates see own timeline" ON public.application_timeline
  FOR SELECT USING (
    application_id IN (
      SELECT id FROM public.applications WHERE candidate_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Employers see timeline for their jobs" ON public.application_timeline;
CREATE POLICY "Employers see timeline for their jobs" ON public.application_timeline
  FOR SELECT USING (
    application_id IN (
      SELECT a.id FROM public.applications a
      JOIN public.jobs j ON a.job_id = j.id
      WHERE j.employer_id = auth.uid()
    )
  );

-- The status-change trigger (create_application_timeline_event) is SECURITY INVOKER,
-- so the INSERT below runs with the caller's rights. Without an INSERT policy an
-- employer updating an application status would be denied by RLS.
DROP POLICY IF EXISTS "Candidates insert own timeline events" ON public.application_timeline;
CREATE POLICY "Candidates insert own timeline events" ON public.application_timeline
  FOR INSERT WITH CHECK (
    application_id IN (
      SELECT id FROM public.applications WHERE candidate_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Employers insert timeline for their jobs" ON public.application_timeline;
CREATE POLICY "Employers insert timeline for their jobs" ON public.application_timeline
  FOR INSERT WITH CHECK (
    application_id IN (
      SELECT a.id FROM public.applications a
      JOIN public.jobs j ON a.job_id = j.id
      WHERE j.employer_id = auth.uid()
    )
  );

-- Insert trigger function for auto-creating timeline events
CREATE OR REPLACE FUNCTION create_application_timeline_event()
RETURNS TRIGGER AS $$
BEGIN
  -- Only create event if status changed
  IF OLD.status IS DISTINCT FROM NEW.status THEN
    INSERT INTO public.application_timeline (application_id, status)
    VALUES (NEW.id, NEW.status);
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Create trigger
DROP TRIGGER IF EXISTS application_status_trigger ON public.applications;
CREATE TRIGGER application_status_trigger
  AFTER UPDATE ON public.applications
  FOR EACH ROW
  EXECUTE FUNCTION create_application_timeline_event();

-- Index
CREATE INDEX IF NOT EXISTS idx_application_timeline_application ON public.application_timeline(application_id);

-- ============================================
-- RESUMES TABLE (Phase 1)
-- ============================================

CREATE TABLE IF NOT EXISTS public.resumes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  candidate_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  filename TEXT NOT NULL,
  storage_path TEXT NOT NULL,
  is_primary BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.resumes ENABLE ROW LEVEL SECURITY;

-- RLS Policies for resumes
DROP POLICY IF EXISTS "Owners manage resumes" ON public.resumes;
CREATE POLICY "Owners manage resumes" ON public.resumes
  FOR ALL USING (auth.uid() = candidate_id);

-- Index
CREATE INDEX IF NOT EXISTS idx_resumes_candidate ON public.resumes(candidate_id);

-- ============================================
-- ADD RESUME_ID TO APPLICATIONS
-- ============================================

ALTER TABLE public.applications ADD COLUMN IF NOT EXISTS resume_id UUID REFERENCES public.resumes(id) ON DELETE SET NULL;

-- ============================================
-- SAVED SEARCHES TABLE (Phase 1)
-- ============================================

CREATE TABLE IF NOT EXISTS public.saved_searches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  candidate_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  search_query JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.saved_searches ENABLE ROW LEVEL SECURITY;

-- RLS Policies for saved searches
DROP POLICY IF EXISTS "Owners manage saved searches" ON public.saved_searches;
CREATE POLICY "Owners manage saved searches" ON public.saved_searches
  FOR ALL USING (auth.uid() = candidate_id);

-- Index
CREATE INDEX IF NOT EXISTS idx_saved_searches_candidate ON public.saved_searches(candidate_id);

-- ============================================
-- FULL-TEXT SEARCH (Phase 1)
-- ============================================

-- Create full-text search index on jobs
DROP INDEX IF EXISTS idx_jobs_search;
CREATE INDEX idx_jobs_search ON public.jobs
  USING GIN (to_tsvector('english',
    COALESCE(title, '') || ' ' ||
    COALESCE(description, '') || ' ' ||
    COALESCE(company_name, '') || ' ' ||
    COALESCE(location_city, '') || ' ' ||
    COALESCE(location_country, '')
  ));

-- Create search function
CREATE OR REPLACE FUNCTION public.search_jobs(
  search_query TEXT,
  filters JSONB DEFAULT '{}'::JSONB
)
RETURNS TABLE (
  id UUID,
  title TEXT,
  company_name TEXT,
  description TEXT,
  location_city TEXT,
  location_state TEXT,
  location_country TEXT,
  job_type TEXT,
  salary_min INTEGER,
  salary_max INTEGER,
  salary_currency TEXT,
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  created_at TIMESTAMPTZ,
  rank REAL
)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    j.id,
    j.title,
    j.company_name,
    j.description,
    j.location_city,
    j.location_state,
    j.location_country,
    j.job_type,
    j.salary_min,
    j.salary_max,
    j.salary_currency,
    j.latitude,
    j.longitude,
    j.created_at,
    ts_rank(
      to_tsvector('english', 
        COALESCE(j.title, '') || ' ' || 
        COALESCE(j.description, '') || ' ' || 
        COALESCE(j.company_name, '') || ' ' ||
        COALESCE(j.location_city, '') || ' ' ||
        COALESCE(j.location_country, '')
      ),
      COALESCE(plainto_tsquery('english', search_query), '')
    ) as rank
  FROM public.jobs j
  WHERE j.is_active = true
    AND (
      search_query IS NULL 
      OR search_query = ''
      OR to_tsvector('english', 
        COALESCE(j.title, '') || ' ' || 
        COALESCE(j.description, '') || ' ' || 
        COALESCE(j.company_name, '') || ' ' ||
        COALESCE(j.location_city, '') || ' ' ||
        COALESCE(j.location_country, '')
      ) @@ COALESCE(plainto_tsquery('english', search_query), '')::tsquery
    )
  ORDER BY rank DESC NULLS LAST, j.created_at DESC;
END
$$;

-- Create autocomplete function
CREATE OR REPLACE FUNCTION public.get_search_suggestions(partial TEXT)
RETURNS TABLE(suggestion TEXT, result_count BIGINT) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    COALESCE(j.title, j.company_name)::TEXT as suggestion,
    COUNT(*)::BIGINT as result_count
  FROM public.jobs j
  WHERE j.is_active = true
    AND (
      LOWER(j.title) LIKE LOWER(partial || '%')
      OR LOWER(j.company_name) LIKE LOWER(partial || '%')
      OR LOWER(j.location_city) LIKE LOWER(partial || '%')
    )
  GROUP BY COALESCE(j.title, j.company_name)
  ORDER BY result_count DESC
  LIMIT 10;
END
$$ LANGUAGE plpgsql;

COMMIT;

-- ============================================
-- STORAGE SETUP (Run separately in SQL Editor)
-- ============================================

-- Create resumes bucket (run as separate statement)
-- INSERT INTO storage.buckets (id, name, public) VALUES ('resumes', 'resumes', true);

-- Storage policy for resumes
-- CREATE POLICY "Candidates upload own resumes"
--   ON storage.objects FOR INSERT
--   WITH CHECK (
--     bucket_id = 'resumes' 
--     AND auth.uid()::text = (storage.foldername(name))[1]
--   );
  
-- CREATE POLICY "Anyone can view resumes"
--   ON storage.objects FOR SELECT
--   USING (bucket_id = 'resumes');

-- CREATE POLICY "Candidates delete own resumes"
--   ON storage.objects FOR DELETE
--   USING (
--     bucket_id = 'resumes'
--     AND auth.uid()::text = (storage.foldername(name))[1]
--   );

-- Note: The storage policies need to be run separately after the bucket is created
-- This is because INSERT and CREATE POLICY on storage require separate transactions