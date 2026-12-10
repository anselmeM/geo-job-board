-- Remove denormalized company_name from jobs table
-- This migration:
-- 1. Adds a view or updates queries to use companies.name via JOIN
-- 2. Eventually drops the company_name column from jobs
--
-- SAFETY: Run this only after confirming all application code uses
-- the companies relation (job.companies.name) instead of job.company_name.
--
-- Step 1: Verify no code depends on company_name by grepping for it.
-- Step 2: Backfill (already correct if company_name matches companies.name).
-- Step 3: Drop the column.

-- For now, add a trigger that keeps company_name in sync with companies.name
-- so existing queries keep working while new code uses the JOIN.

CREATE OR REPLACE FUNCTION public.sync_company_name()
RETURNS TRIGGER AS $$
BEGIN
  SELECT name INTO NEW.company_name
  FROM public.companies
  WHERE id = NEW.company_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE OR REPLACE TRIGGER trg_sync_company_name
  BEFORE INSERT OR UPDATE OF company_id ON jobs
  FOR EACH ROW
  EXECUTE FUNCTION sync_company_name();

-- When ready to fully remove the column, uncomment:
-- ALTER TABLE jobs DROP COLUMN company_name;
