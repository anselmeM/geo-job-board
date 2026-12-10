-- Employer access to application-linked resumes and applicant profiles.
-- An employer may read a resume row / storage object / candidate profile
-- only when that candidate applied (with that resume) to one of the
-- employer's own jobs. Idempotent: safe to re-run.

CREATE POLICY "Employers can view application resumes"
  ON public.resumes FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.applications a
      JOIN public.jobs j ON j.id = a.job_id
      WHERE a.resume_id = resumes.id AND j.employer_id = auth.uid()
    )
  );

CREATE POLICY "Employers can view application resumes"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'resumes' AND EXISTS (
      SELECT 1 FROM public.resumes r
      JOIN public.applications a ON a.resume_id = r.id
      JOIN public.jobs j ON j.id = a.job_id
      WHERE (r.storage_path = storage.objects.name OR r.storage_path LIKE '%/' || storage.objects.name)
        AND j.employer_id = auth.uid()
    )
  );

CREATE POLICY "Employers can view applicant profiles"
  ON public.profiles FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.applications a
      JOIN public.jobs j ON j.id = a.job_id
      WHERE a.candidate_id = profiles.id AND j.employer_id = auth.uid()
    )
  );
