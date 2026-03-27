-- Geo Job Board - Storage Bucket Setup
-- Run this SQL in Supabase SQL Editor to create the required storage buckets
-- Note: MIME type restrictions should be set in the Supabase Dashboard UI

-- ============================================
-- RESUMES BUCKET
-- ============================================

-- Create resumes bucket (5MB limit)
INSERT INTO storage.buckets (id, name, public, file_size_limit)
VALUES ('resumes', 'resumes', true, 5242880);

-- Storage policies for resumes
CREATE POLICY "Candidates can upload own resumes"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'resumes' 
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Anyone can view resumes"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'resumes');

CREATE POLICY "Candidates delete own resumes"
  ON storage.objects FOR DELETE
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
CREATE POLICY "Employers can upload company logos"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'companies' 
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Anyone can view company logos"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'companies');

CREATE POLICY "Employers delete own logos"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'companies'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );