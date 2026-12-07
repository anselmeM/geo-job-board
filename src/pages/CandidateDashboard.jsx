import { useAuth } from '../contexts/AuthContext'
import ResumeUploader, { ResumeCard } from '../components/ResumeUploader'
import { formatSalary, formatPostedDate } from '../utils/format'
import { Calendar, DollarSign, FileText, Heart, Loader, MapPin, Send } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useResumes, useDeleteResume, useSetPrimaryResume } from '../hooks/useResumes'
import { useSavedJobs, useAppliedJobs } from '../hooks/useJobs'
import { useQueryClient } from '@tanstack/react-query'
import { useToast } from '../contexts/ToastContext'

const STATUS_STYLES = {
  pending: 'bg-accent-500/10 text-accent-600 ring-accent-500/30',
  viewed: 'bg-secondary-100 text-secondary-700 ring-secondary-300',
  accepted: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
  rejected: 'bg-primary-50 text-primary-700 ring-primary-200',
}

export default function CandidateDashboard() {
  const { user } = useAuth()
  const { data: resumes = [], isLoading: resumesLoading } = useResumes()
  const { data: savedJobs = [] } = useSavedJobs()
  const { data: appliedJobs = [], isLoading: applicationsLoading } = useAppliedJobs()
  const queryClient = useQueryClient()
  const { toast } = useToast()
  const deleteResume = useDeleteResume()
  const setPrimaryResume = useSetPrimaryResume()

  const isLoading = resumesLoading || applicationsLoading

  async function handleDeleteResume(id) {
    try {
      await deleteResume.mutateAsync(id)
      toast.success('Resume deleted')
    } catch (err) {
      console.error('Error deleting resume:', err)
      toast.error('Failed to delete resume')
    }
  }

  async function handleSetPrimary(id) {
    try {
      await setPrimaryResume.mutateAsync(id)
      toast.success('Primary resume updated')
    } catch (err) {
      console.error('Error setting primary resume:', err)
      toast.error('Failed to update primary resume')
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader className="h-8 w-8 animate-spin text-primary-600" />
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-primary-700">Candidate</p>
      <h1 className="mt-2 text-3xl sm:text-4xl text-secondary-900 mb-8">My Dashboard</h1>

      <div className="grid gap-10">
        {/* Resumes Section */}
        <section>
          <div className="flex items-center gap-2 mb-4">
            <FileText className="h-4 w-4 text-primary-600" />
            <h2 className="font-mono text-xs uppercase tracking-wider text-secondary-600">
              My Resumes
            </h2>
          </div>

          <div className="bg-white rounded-2xl border border-secondary-200 p-6">
            {resumesLoading ? (
              <div className="flex items-center justify-center py-4">
                <Loader className="h-6 w-6 animate-spin text-primary-600" />
              </div>
            ) : resumes.length > 0 ? (
              <div className="space-y-3 mb-4">
                {resumes.map((resume) => (
                  <ResumeCard
                    key={resume.id}
                    resume={resume}
                    onDelete={handleDeleteResume}
                    onSetPrimary={handleSetPrimary}
                  />
                ))}
              </div>
            ) : null}

            <ResumeUploader
              candidateId={user.id}
              onUploadComplete={() => {
                queryClient.invalidateQueries({ queryKey: ['resumes', user.id] })
              }}
            />
          </div>
        </section>

        {/* Saved Jobs Section */}
        <section>
          <div className="flex items-center gap-2 mb-4">
            <Heart className="h-4 w-4 text-primary-600" />
            <h2 className="font-mono text-xs uppercase tracking-wider text-secondary-600">
              Saved Jobs
            </h2>
          </div>

          {savedJobs.length === 0 ? (
            <div className="bg-white rounded-2xl border border-dashed border-secondary-300 p-6 text-center">
              <p className="text-secondary-600">
                No saved jobs yet. Browse jobs and click the heart to save them.
              </p>
              <Link
                to="/jobs"
                className="text-primary-700 hover:text-primary-600 font-medium mt-2 inline-block"
              >
                Browse Jobs →
              </Link>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {savedJobs.map((job) => (
                <Link
                  key={job.id}
                  to={`/jobs/${job.id}`}
                  className="bg-white rounded-2xl border border-secondary-200 p-5 transition-colors hover:border-secondary-400"
                >
                  <h3 className="font-semibold text-secondary-900">{job.title}</h3>
                  <p className="text-secondary-600 text-sm">{job.company_name}</p>
                  <div className="flex flex-wrap gap-2 mt-3 text-sm text-secondary-500">
                    {job.location_city && (
                      <span className="flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        {job.location_city}
                      </span>
                    )}
                    {formatSalary(job) && (
                      <span className="flex items-center gap-1">
                        <DollarSign className="h-3 w-3" />
                        {formatSalary(job)}
                      </span>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Applied Jobs Section */}
        <section>
          <div className="flex items-center gap-2 mb-4">
            <Send className="h-4 w-4 text-primary-600" />
            <h2 className="font-mono text-xs uppercase tracking-wider text-secondary-600">
              My Applications
            </h2>
          </div>

          {appliedJobs.length === 0 ? (
            <div className="bg-white rounded-2xl border border-dashed border-secondary-300 p-6 text-center">
              <p className="text-secondary-600">
                No applications yet. Apply to jobs you're interested in!
              </p>
              <Link
                to="/jobs"
                className="text-primary-700 hover:text-primary-600 font-medium mt-2 inline-block"
              >
                Find Jobs →
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {appliedJobs.map((job) => (
                <Link
                  key={job.id}
                  to={`/jobs/${job.id}`}
                  className="bg-white rounded-2xl border border-secondary-200 p-5 transition-colors hover:border-secondary-400 block"
                >
                  <div className="flex justify-between items-start gap-4">
                    <div>
                      <h3 className="font-semibold text-secondary-900">{job.title}</h3>
                      <p className="text-secondary-600 text-sm">{job.company_name}</p>
                      <div className="flex flex-wrap gap-x-4 gap-y-2 mt-3 text-sm text-secondary-500">
                        {job.location_city && (
                          <span className="flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {job.location_city}
                          </span>
                        )}
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          Applied {formatPostedDate(job.applied_at)}
                        </span>
                      </div>
                    </div>
                    <span
                      className={`px-2 py-0.5 font-mono text-[11px] uppercase tracking-wide rounded-full ring-1 ring-inset ${
                        STATUS_STYLES[job.application_status] || STATUS_STYLES.pending
                      }`}
                    >
                      {job.application_status}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
