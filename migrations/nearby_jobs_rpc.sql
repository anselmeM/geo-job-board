-- nearby_jobs() RPC Function
-- Run AFTER rls-hardening-postgis.sql (needs PostGIS extension)
--
-- Returns active jobs within a given radius (miles) of a lat/lng point,
-- ordered by distance.  Uses ST_DWithin on geography for accurate
-- great-circle distance — no JS-side Haversine needed.

CREATE OR REPLACE FUNCTION public.nearby_jobs(
  p_lat        DOUBLE PRECISION,
  p_lng        DOUBLE PRECISION,
  radius_miles DOUBLE PRECISION DEFAULT 25,
  page_num     INTEGER          DEFAULT 1,
  page_size    INTEGER          DEFAULT 20
)
RETURNS TABLE (
  id                   UUID,
  title                TEXT,
  company_name         TEXT,
  description          TEXT,
  location_address     TEXT,
  location_city        TEXT,
  location_state       TEXT,
  location_country     TEXT,
  latitude             DECIMAL(10,8),
  longitude            DECIMAL(11,8),
  salary_min           INTEGER,
  salary_max           INTEGER,
  salary_currency      TEXT,
  job_type             TEXT,
  application_deadline DATE,
  is_active            BOOLEAN,
  view_count           INTEGER,
  company_id           UUID,
  created_at           TIMESTAMPTZ,
  updated_at           TIMESTAMPTZ,
  distance_miles       DOUBLE PRECISION
)
LANGUAGE plpgsql
SECURITY DEFINER
-- Pin the search path so this SECURITY DEFINER function cannot be used to
-- reach objects in the caller's or a hijacked schema.
SET search_path = public, extensions
AS $$
DECLARE
  radius_meters DOUBLE PRECISION;
  offset_val    INTEGER;
BEGIN
  radius_meters := radius_miles * 1609.344;
  offset_val    := (page_num - 1) * page_size;

  RETURN QUERY
  SELECT
    j.id, j.title, j.company_name, j.description,
    j.location_address, j.location_city, j.location_state, j.location_country,
    j.latitude, j.longitude,
    j.salary_min, j.salary_max, j.salary_currency,
    j.job_type, j.application_deadline,
    j.is_active, j.view_count, j.company_id,
    j.created_at, j.updated_at,
    ST_Distance(
      ST_SetSRID(ST_MakePoint(j.longitude::double precision, j.latitude::double precision), 4326)::geography,
      ST_SetSRID(ST_MakePoint(p_lng, p_lat), 4326)::geography
    ) / 1609.344 AS distance_miles
  FROM public.jobs j
  WHERE j.is_active = true
    AND j.latitude IS NOT NULL
    AND j.longitude IS NOT NULL
    AND (j.application_deadline IS NULL OR j.application_deadline >= CURRENT_DATE)
    AND ST_DWithin(
      ST_SetSRID(ST_MakePoint(j.longitude::double precision, j.latitude::double precision), 4326)::geography,
      ST_SetSRID(ST_MakePoint(p_lng, p_lat), 4326)::geography,
      radius_meters
    )
  ORDER BY distance_miles ASC
  LIMIT page_size
  OFFSET offset_val;
END;
$$;

GRANT EXECUTE ON FUNCTION public.nearby_jobs TO authenticated;
GRANT EXECUTE ON FUNCTION public.nearby_jobs TO anon;