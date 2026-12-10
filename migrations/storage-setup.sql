-- Geo Job Board - Storage Bucket Setup
-- Run this SQL in Supabase SQL Editor to create the required storage buckets
-- Note: MIME type restrictions should be set in the Supabase Dashboard UI

-- ============================================
-- RESUMES BUCKET
-- ============================================

-- Create resumes bucket (5MB limit)
-- Private: resumes are PII. Reads go through short-lived signed URLs
-- (see resumeService.getSignedUrl), never through public URLs.
INSERT INTO storage.buckets (id, name, public, file_size_limit)
VALUES ('resumes', 'resumes', false, 5242880);

-- Storage policies for resumes
CREATE POLICY "Candidates can upload own resumes"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'resumes' 
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

-- Only the owner can read their own resumes.
DROP POLICY IF EXISTS "Anyone can view resumes" ON storage.objects;
CREATE POLICY "Owners can view own resumes"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'resumes'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Candidates delete own resumes"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'resumes'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Candidates update own resumes"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id = 'resumes'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

-- ============================================
-- COMPANIES BUCKET (for logos)
-- ============================================

-- Create companies bucket (2MB limit)
INSERT INTO storage.buckets (id, name, public, file_size_limit)
VALUES ('companies', 'companies', true, 2097152);

-- Storage policies for companies
-- companyService uploads to logos/<employerId>/logo.<ext>, so the owner id
-- is the second path segment.
CREATE POLICY "Employers can upload company logos"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'companies'
    AND (storage.foldername(name))[1] = 'logos'
    AND auth.uid()::text = (storage.foldername(name))[2]
  );

CREATE POLICY "Anyone can view company logos"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'companies');

CREATE POLICY "Employers delete own logos"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'companies'
    AND (storage.foldername(name))[1] = 'logos'
    AND auth.uid()::text = (storage.foldername(name))[2]
  );