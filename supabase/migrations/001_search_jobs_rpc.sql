-- search_jobs RPC for full-text search with ranking
-- Run this migration to enable advanced search via supabase.rpc('search_jobs', ...)

CREATE OR REPLACE FUNCTION search_jobs(
  search_query text DEFAULT '',
  filters jsonb DEFAULT '{}'::jsonb
)
RETURNS TABLE (
  id uuid,
  title text,
  description text,
  company_name text,
  location_city text,
  location_state text,
  location_country text,
  job_type text,
  salary_min integer,
  salary_max integer,
  salary_currency text,
  application_deadline date,
  latitude double precision,
  longitude double precision,
  is_active boolean,
  created_at timestamptz,
  rank real
)
LANGUAGE sql
STABLE
AS $$
  SELECT
    j.id,
    j.title,
    j.description,
    j.company_name,
    j.location_city,
    j.location_state,
    j.location_country,
    j.job_type,
    j.salary_min,
    j.salary_max,
    j.salary_currency,
    j.application_deadline,
    j.latitude,
    j.longitude,
    j.is_active,
    j.created_at,
    ts_rank(
      to_tsvector('english', coalesce(j.title, '') || ' ' || coalesce(j.description, '') || ' ' || coalesce(j.company_name, '')),
      plainto_tsquery('english', search_query)
    ) AS rank
  FROM jobs j
  WHERE j.is_active = true
    AND (
      search_query = ''
      OR to_tsvector('english', coalesce(j.title, '') || ' ' || coalesce(j.description, '') || ' ' || coalesce(j.company_name, ''))
         @@ plainto_tsquery('english', search_query)
    )
    AND (
      filters->>'jobType' IS NULL
      OR j.job_type = filters->>'jobType'
    )
    AND (
      filters->>'salaryMin' IS NULL
      OR j.salary_max >= (filters->>'salaryMin')::integer
    )
    AND (
      filters->>'salaryMax' IS NULL
      OR j.salary_min <= (filters->>'salaryMax')::integer
    )
    AND (
      filters->>'locationCity' IS NULL
      OR j.location_city ILIKE '%' || (filters->>'locationCity') || '%'
    )
    AND (
      j.application_deadline IS NULL
      OR j.application_deadline >= CURRENT_DATE
    )
  ORDER BY rank DESC, j.created_at DESC;
$$;
