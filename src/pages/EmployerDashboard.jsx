import { useEffect, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useEmployerJobs, useDeleteJob } from '../hooks/useJobs'
import { useToast } from '../contexts/ToastContext'
import { formatSalary, formatPostedDate } from '../utils/format'
import { Check, Eye, Loader, MousePointerClick, Plus, Search, Trash2 } from 'lucide-react'

function postedLabel(job) {
  if (!job.created_at) return ''
  const days = Math.floor((Date.now() - new Date(job.created_at).getTime()) / 86400000)
  if (Number.isNaN(days)) return ''
  if (days <= 0) return 'today'
  if (days === 1) return '1d'
  return days >= 30 ? '30d+' : `${days}d`
}

export default function EmployerDashboard() {
  const navigate = useNavigate()
  const { toast } = useToast()
  const { data: jobs = [], isLoading } = useEmployerJobs()
  const deleteMutation = useDeleteJob()
  const [deleting, setDeleting] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedJobId, setSelectedJobId] = useState(null)

  const filteredJobs = jobs.filter((job) =>
    `${job.title} ${job.company_name}`.toLowerCase().includes(searchQuery.trim().toLowerCase()),
  )
  const selectedJob = filteredJobs.find((job) => job.id === selectedJobId) || null

  useEffect(() => {
    if (filteredJobs.length > 0 && !filteredJobs.some((job) => job.id === selectedJobId)) {
      setSelectedJobId(filteredJobs[0].id)
    }
  }, [filteredJobs, selectedJobId])

  async function handleDelete(jobId) {
    if (!confirm('Are you sure you want to delete this job?')) return

    setDeleting(jobId)
    try {
      await deleteMutation.mutateAsync(jobId)
      toast.success('Job deleted')
    } catch (error) {
      console.error('Error deleting job:', error)
      toast.error('Failed to delete the job. Please try again.')
    } finally {
      setDeleting(null)
    }
  }

  const locationLabel = selectedJob
    ? [selectedJob.location_address, selectedJob.location_city, selectedJob.location_state]
        .filter(Boolean)
        .join(', ')
    : ''
  const typeLabel = selectedJob
    ? selectedJob.job_type === 'on-site'
      ? 'On Site'
      : selectedJob.job_type
    : ''
  const highlights = selectedJob
    ? [
        `${selectedJob.view_count || 0} views`,
        locationLabel || null,
        typeLabel ? `${typeLabel} role` : null,
        selectedJob.application_deadline
          ? `Apply by ${formatPostedDate(selectedJob.application_deadline)}`
          : null,
        selectedJob.created_at ? `Posted ${formatPostedDate(selectedJob.created_at)}` : null,
      ].filter(Boolean)
    : []

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader className="h-8 w-8 animate-spin text-primary-600" />
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex flex-wrap justify-between items-end gap-4 mb-8">
        <div>
          <p className="text-sm font-medium text-primary-700">Employer</p>
          <h1 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-secondary-900">
            My Job Listings
          </h1>
          <p className="mt-1 text-secondary-600">Manage your posted jobs</p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/jobs/new')}
          className="flex items-center gap-2 px-5 py-2.5 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 transition-colors"
        >
          <Plus className="h-5 w-5" />
          Post New Job
        </button>
      </div>

      {jobs.length > 0 && (
        <div className="mx-auto mb-3 w-full max-w-2xl rounded-2xl bg-secondary-100 p-1.5 sm:rounded-full">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-secondary-400" />
            <input
              type="text"
              placeholder="Search your jobs by title"
              aria-label="Search your jobs"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full border-0 bg-transparent py-2.5 pl-10 pr-4 focus:outline-none focus:ring-0"
            />
          </div>
        </div>
      )}

      {jobs.length === 0 ? (
        <div className="bg-white rounded-xl border border-dashed border-secondary-300 p-12 text-center">
          <div className="bg-secondary-100 rounded-full p-4 w-fit mx-auto mb-4">
            <Plus className="h-8 w-8 text-secondary-400" />
          </div>
          <h2 className="text-lg font-medium text-secondary-900">No jobs posted yet</h2>
          <p className="text-secondary-600 mt-1 mb-4">Start by posting your first job listing</p>
          <button
            type="button"
            onClick={() => navigate('/jobs/new')}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 transition-colors"
          >
            <Plus className="h-5 w-5" />
            Post a Job
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-6 md:grid md:grid-cols-[minmax(300px,360px)_minmax(0,1fr)] md:items-start">
          {/* Detail panel. Rendered first in the DOM so heading order
              stays h1 -> h2 -> h3; visually it sits second on desktop and
              below the list on mobile via order utilities. */}
          {filteredJobs.length > 0 && (
            <aside aria-label="Job details" className="order-2 md:order-2">
              <h2 className="sr-only">Job details</h2>
              <div className="md:sticky md:top-24">
                {selectedJob ? (
                  <div className="space-y-4">
                    <div className="rounded-xl border border-secondary-200 bg-white p-6 shadow-sm">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                          <span
                            aria-hidden="true"
                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-secondary-200 bg-secondary-100 text-sm font-bold text-secondary-700"
                          >
                            {selectedJob.company_name?.charAt(0) || '?'}
                          </span>
                          <p className="text-sm font-medium text-secondary-500">
                            {selectedJob.company_name}
                          </p>
                        </div>
                        <span
                          className={`shrink-0 rounded-md px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${
                            selectedJob.is_active
                              ? 'bg-emerald-50 text-emerald-800 ring-emerald-200'
                              : 'bg-secondary-100 text-secondary-600 ring-secondary-300'
                          }`}
                        >
                          {selectedJob.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </div>

                      <p className="mt-3 text-2xl font-bold tracking-tight text-secondary-900">
                        {selectedJob.title}
                      </p>

                      <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-secondary-600">
                        <span>
                          {selectedJob.location_city || 'Remote'}
                          {selectedJob.location_state && `, ${selectedJob.location_state}`}
                        </span>
                        <span aria-hidden="true">•</span>
                        <span className="font-medium text-secondary-800">
                          {formatSalary(selectedJob, 'Not specified')}
                        </span>
                        <span aria-hidden="true">•</span>
                        <span className="capitalize">{typeLabel}</span>
                        <span aria-hidden="true">•</span>
                        <span>{selectedJob.view_count || 0} views</span>
                      </div>

                      {selectedJob.description && (
                        <p className="mt-5 whitespace-pre-line leading-relaxed text-secondary-600 line-clamp-6">
                          {selectedJob.description}
                        </p>
                      )}

                      <div className="mt-6 flex flex-col gap-3 min-[480px]:flex-row">
                        <Link
                          to={`/employer/jobs/${selectedJob.id}/analytics#applications`}
                          aria-label={`View analytics for ${selectedJob.title}`}
                          className="inline-flex flex-1 items-center justify-center rounded-lg bg-secondary-900 px-5 py-3 font-semibold text-white transition-colors hover:bg-secondary-800"
                        >
                          View applications
                        </Link>
                        <Link
                          to={`/jobs/${selectedJob.id}/edit`}
                          aria-label={`Edit ${selectedJob.title}`}
                          className="inline-flex flex-1 items-center justify-center rounded-lg border border-secondary-300 px-5 py-3 font-semibold text-secondary-800 transition-colors hover:bg-secondary-50"
                        >
                          Edit job
                        </Link>
                      </div>

                      <div className="mt-4 flex items-center justify-between">
                        <Link
                          to={`/jobs/${selectedJob.id}`}
                          aria-label={`View ${selectedJob.title}`}
                          className="inline-flex items-center gap-1.5 text-sm font-medium text-primary-700 hover:underline"
                        >
                          <Eye className="h-4 w-4" aria-hidden="true" />
                          View public listing
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDelete(selectedJob.id)}
                          disabled={deleting === selectedJob.id}
                          aria-label={`Delete ${selectedJob.title}`}
                          className="inline-flex items-center gap-1.5 text-sm font-medium text-red-600 transition-colors hover:text-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {deleting === selectedJob.id ? (
                            <Loader className="h-4 w-4 animate-spin" aria-hidden="true" />
                          ) : (
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          )}
                          Delete job
                        </button>
                      </div>
                    </div>

                    {highlights.length > 0 && (
                      <div className="rounded-xl border border-secondary-200 bg-white p-6 shadow-sm">
                        <p className="font-semibold text-secondary-900">Job highlights</p>
                        <ul className="mt-3 grid gap-2 text-sm text-secondary-600 sm:grid-cols-2">
                          {highlights.map((item) => (
                            <li key={item} className="flex items-center gap-2">
                              <Check
                                className="h-4 w-4 shrink-0 text-primary-600"
                                aria-hidden="true"
                              />
                              <span className="capitalize">{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="rounded-xl border border-secondary-200 bg-white p-10 text-center">
                    <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-secondary-300 text-secondary-500">
                      <MousePointerClick className="h-6 w-6" aria-hidden="true" />
                    </span>
                    <p className="mt-4 font-semibold text-secondary-900">
                      Select a job to see details
                    </p>
                    <p className="mt-1 text-sm text-secondary-500">
                      Choose a listing to view applications and manage it.
                    </p>
                  </div>
                )}
              </div>
            </aside>
          )}

          {/* Job List */}
          <div className="order-1 md:order-1 min-w-0">
            {filteredJobs.length === 0 ? (
              <div className="rounded-xl border border-dashed border-secondary-300 bg-white p-12 text-center">
                <h3 className="text-lg font-medium text-secondary-900">
                  No jobs match your search
                </h3>
                <p className="mt-1 text-secondary-500">Try a different title or company name.</p>
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="mt-4 inline-flex items-center rounded-lg border border-secondary-300 px-4 py-2 text-sm font-medium text-secondary-700 transition-colors hover:bg-secondary-50"
                >
                  Clear search
                </button>
              </div>
            ) : (
              <div>
                <p className="mb-3 text-sm font-medium text-secondary-600">
                  {filteredJobs.length} job{filteredJobs.length !== 1 ? 's' : ''} found
                </p>
                <div>
                  {filteredJobs.map((job) => {
                    const selected = job.id === selectedJobId
                    return (
                      <button
                        key={job.id}
                        type="button"
                        onClick={() => setSelectedJobId(job.id)}
                        aria-pressed={selected}
                        className={`group block w-full border-b border-secondary-200 px-4 py-4 text-left transition-colors last:border-b-0 ${
                          selected ? 'bg-secondary-100' : 'hover:bg-secondary-100'
                        }`}
                      >
                        <div className="flex items-start gap-2.5">
                          <span
                            aria-hidden="true"
                            className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-secondary-200 bg-secondary-100 text-xs font-bold text-secondary-700"
                          >
                            {job.company_name?.charAt(0) || '?'}
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <p className="truncate text-sm font-medium text-secondary-700">
                                {job.company_name}
                              </p>
                              <span
                                className={`shrink-0 rounded-md px-1.5 py-0.5 text-[11px] font-medium ring-1 ring-inset ${
                                  job.is_active
                                    ? 'bg-emerald-50 text-emerald-800 ring-emerald-200'
                                    : 'bg-secondary-100 text-secondary-600 ring-secondary-300'
                                }`}
                              >
                                {job.is_active ? 'Active' : 'Inactive'}
                              </span>
                            </div>
                            <h3
                              className={`mt-0.5 text-[15px] font-bold leading-snug transition-colors group-hover:text-primary-700 ${
                                selected ? 'text-primary-700' : 'text-secondary-900'
                              }`}
                            >
                              {job.title}
                            </h3>
                          </div>
                        </div>
                        <p className="mt-2 pl-[42px] text-sm text-secondary-500">
                          {job.location_city || 'Remote'}
                          {job.location_state && `, ${job.location_state}`}
                        </p>
                        <p className="mt-0.5 pl-[42px] text-sm text-secondary-600">
                          {formatSalary(job, 'Not specified')}
                        </p>
                        <div className="mt-2 flex items-center justify-between pl-[42px]">
                          <span className="text-xs font-medium capitalize text-primary-700">
                            {job.job_type === 'on-site' ? 'On Site' : job.job_type}
                          </span>
                          <span className="text-xs text-secondary-400">
                            {postedLabel(job) ||
                              (job.application_deadline
                                ? `Due ${formatPostedDate(job.application_deadline)}`
                                : '')}
                          </span>
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
