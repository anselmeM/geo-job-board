-- Geo Job Board - RLS Hardening + PostGIS Distance Filtering
-- Run this SQL in Supabase SQL Editor AFTER phase1-setup.sql
--
-- Contains:
--   1. Re-asserts candidate-only RLS on resumes and saved_searches
--      (phase1-setup.sql already enables RLS there with its
--      "Owners manage ..." policies; the per-operation policies below are
--      equivalent and DROP/CREATE-idempotent, so ordering with phase1 is
--      not load-bearing)
--   2. Adds employer "view own jobs" policy (including inactive)
--   3. Creates PostGIS-based nearby_jobs() RPC for server-side distance filtering
--      (implemented in nearby_jobs_rpc.sql — run that file after this one)
--   4. Adds spatial index for efficient geo queries

BEGIN;

-- ============================================
-- POSTGIS EXTENSION
-- ============================================

CREATE EXTENSION IF NOT EXISTS postgis WITH SCHEMA extensions;

-- ============================================
-- RLS: RESUMES TABLE (candidate-only)
-- ============================================

ALTER TABLE public.resumes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Candidates can view own resumes" ON public.resumes;
CREATE POLICY "Candidates can view own resumes" ON public.resumes
  FOR SELECT USING (auth.uid() = candidate_id);

DROP POLICY IF EXISTS "Candidates can insert own resumes" ON public.resumes;
CREATE POLICY "Candidates can insert own resumes" ON public.resumes
  FOR INSERT WITH CHECK (auth.uid() = candidate_id);

DROP POLICY IF EXISTS "Candidates can update own resumes" ON public.resumes;
CREATE POLICY "Candidates can update own resumes" ON public.resumes
  FOR UPDATE USING (auth.uid() = candidate_id);

DROP POLICY IF EXISTS "Candidates can delete own resumes" ON public.resumes;
CREATE POLICY "Candidates can delete own resumes" ON public.resumes
  FOR DELETE USING (auth.uid() = candidate_id);

-- ============================================
-- RLS: SAVED_SEARCHES TABLE (candidate-only)
-- ============================================

ALTER TABLE public.saved_searches ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Candidates can view own saved searches" ON public.saved_searches;
CREATE POLICY "Candidates can view own saved searches" ON public.saved_searches
  FOR SELECT USING (auth.uid() = candidate_id);

DROP POLICY IF EXISTS "Candidates can insert own saved searches" ON public.saved_searches;
CREATE POLICY "Candidates can insert own saved searches" ON public.saved_searches
  FOR INSERT WITH CHECK (auth.uid() = candidate_id);

DROP POLICY IF EXISTS "Candidates can update own saved searches" ON public.saved_searches;
CREATE POLICY "Candidates can update own saved searches" ON public.saved_searches
  FOR UPDATE USING (auth.uid() = candidate_id);

DROP POLICY IF EXISTS "Candidates can delete own saved searches" ON public.saved_searches;
CREATE POLICY "Candidates can delete own saved searches" ON public.saved_searches
  FOR DELETE USING (auth.uid() = candidate_id);

-- ============================================
-- RLS FIX: JOBS — Employer can view own jobs
-- ============================================

-- Employers need to see their own inactive jobs (dashboard/analytics)
DROP POLICY IF EXISTS "Employers can view own jobs" ON public.jobs;
CREATE POLICY "Employers can view own jobs" ON public.jobs
  FOR SELECT USING (auth.uid() = employer_id);

-- ============================================
-- POSTGIS: SPATIAL INDEX
-- ============================================

CREATE INDEX IF NOT EXISTS idx_jobs_geo ON public.jobs
  USING GIST (extensions.ST_SetSRID(extensions.ST_MakePoint(longitude::double precision, latitude::double precision), 4326))
  WHERE latitude IS NOT NULL AND longitude IS NOT NULL;

COMMIT;