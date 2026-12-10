import { useEffect, useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import ResumeUploader, { ResumeCard } from '../components/ResumeUploader'
import JobCard from '../components/JobCard'
import { formatSalary, formatPostedDate } from '../utils/format'
import { Check, FileText, Heart, Loader, MousePointerClick, Search, Send } from 'lucide-react'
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

const TABS = [
  { id: 'saved', label: 'Saved jobs', icon: Heart },
  { id: 'applications', label: 'My applications', icon: Send },
]

export default function CandidateDashboard() {
  const { user } = useAuth()
  const { data: resumes = [], isLoading: resumesLoading } = useResumes()
  const { data: savedJobs = [] } = useSavedJobs()
  const { data: appliedJobs = [], isLoading: applicationsLoading } = useAppliedJobs()
  const queryClient = useQueryClient()
  const { toast } = useToast()
  const deleteResume = useDeleteResume()
  const setPrimaryResume = useSetPrimaryResume()

  const [activeTab, setActiveTab] = useState('saved')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedJobId, setSelectedJobId] = useState(null)

  const isLoading = resumesLoading || applicationsLoading

  const activeJobs = activeTab === 'saved' ? savedJobs : appliedJobs
  const filteredJobs = activeJobs.filter((job) =>
    `${job.title} ${job.company_name}`.toLowerCase().includes(searchQuery.trim().toLowerCase()),
  )
  const selectedJob = filteredJobs.find((job) => job.id === selectedJobId) || null

  useEffect(() => {
    if (filteredJobs.length > 0 && !filteredJobs.some((job) => job.id === selectedJobId)) {
      setSelectedJobId(filteredJobs[0].id)
    }
  }, [filteredJobs, selectedJobId])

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

  const salary = selectedJob ? formatSalary(selectedJob) : null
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
        salary ? `Salary ${salary}` : null,
        locationLabel || null,
        typeLabel ? `${typeLabel} role` : null,
        selectedJob.application_deadline
          ? `Apply by ${formatPostedDate(selectedJob.application_deadline)}`
          : null,
        selectedJob.created_at ? `Posted ${formatPostedDate(selectedJob.created_at)}` : null,
        activeTab === 'applications' && selectedJob.applied_at
          ? `Applied ${formatPostedDate(selectedJob.applied_at)}`
          : null,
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
      <p className="text-sm font-medium text-primary-700">Candidate</p>
      <h1 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-secondary-900">
        My Dashboard
      </h1>
      <p className="mt-1 text-secondary-600">
        Your resumes, saved jobs, and applications in one place.
      </p>

      {(savedJobs.length > 0 || appliedJobs.length > 0) && (
        <div className="mx-auto mb-3 mt-8 w-full max-w-2xl rounded-2xl bg-secondary-100 p-1.5 sm:rounded-full">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-secondary-400" />
            <input
              type="text"
              placeholder="Search by job title or company"
              aria-label="Search your jobs"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full border-0 bg-transparent py-2.5 pl-10 pr-4 focus:outline-none focus:ring-0"
            />
          </div>
        </div>
      )}

      {/* Saved / Applications tabs */}
      <div
        role="group"
        aria-label="Dashboard lists"
        className="mb-6 mt-2 flex items-center gap-1 border-b border-secondary-200"
      >
        {TABS.map((tab) => {
          const Icon = tab.icon
          const active = activeTab === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              aria-pressed={active}
              onClick={() => setActiveTab(tab.id)}
              className={`-mb-px flex items-center gap-1.5 border-b-2 px-3 py-2.5 text-sm font-medium transition-colors ${
                active
                  ? 'border-primary-600 text-primary-700'
                  : 'border-transparent text-secondary-600 hover:text-secondary-900'
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              {tab.label}
            </button>
          )
        })}
      </div>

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
                      {activeTab === 'applications' && (
                        <span
                          className={`shrink-0 rounded-md px-2 py-0.5 text-xs font-medium capitalize ring-1 ring-inset ${
                            STATUS_STYLES[selectedJob.application_status] || STATUS_STYLES.pending
                          }`}
                        >
                          {selectedJob.application_status || 'pending'}
                        </span>
                      )}
                    </div>

                    <p className="mt-3 text-2xl font-bold tracking-tight text-secondary-900">
                      {selectedJob.title}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-secondary-600">
                      {locationLabel && <span>{locationLabel}</span>}
                      {salary && (
                        <>
                          <span aria-hidden="true">•</span>
                          <span className="font-medium text-secondary-800">{salary}</span>
                        </>
                      )}
                      {typeLabel && (
                        <>
                          <span aria-hidden="true">•</span>
                          <span className="capitalize">{typeLabel}</span>
                        </>
                      )}
                      {activeTab === 'applications' && selectedJob.applied_at && (
                        <>
                          <span aria-hidden="true">•</span>
                          <span>Applied {formatPostedDate(selectedJob.applied_at)}</span>
                        </>
                      )}
                    </div>

                    {selectedJob.description && (
                      <p className="mt-5 whitespace-pre-line leading-relaxed text-secondary-600 line-clamp-6">
                        {selectedJob.description}
                      </p>
                    )}

                    <div className="mt-6 flex flex-col gap-3 min-[480px]:flex-row">
                      <Link
                        to={`/jobs/${selectedJob.id}`}
                        className="inline-flex flex-1 items-center justify-center rounded-lg bg-secondary-900 px-5 py-3 font-semibold text-white transition-colors hover:bg-secondary-800"
                      >
                        View job details
                      </Link>
                      {activeTab === 'saved' && (
                        <Link
                          to={`/jobs/${selectedJob.id}`}
                          className="inline-flex flex-1 items-center justify-center rounded-lg border border-secondary-300 px-5 py-3 font-semibold text-secondary-800 transition-colors hover:bg-secondary-50"
                        >
                          Apply now
                        </Link>
                      )}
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
                    Choose a listing to view its description and apply.
                  </p>
                </div>
              )}
            </div>
          </aside>
        )}

        {/* Active tab list */}
        <div
          className={`order-1 md:order-1 min-w-0 ${filteredJobs.length === 0 ? 'md:col-span-2' : ''}`}
        >
          {activeJobs.length === 0 ? (
            activeTab === 'saved' ? (
              <div className="rounded-xl border border-dashed border-secondary-300 bg-white p-12 text-center">
                <p className="text-secondary-600">
                  No saved jobs yet. Browse jobs and click the heart to save them.
                </p>
                <Link
                  to="/jobs"
                  className="mt-2 inline-block font-medium text-primary-700 hover:text-primary-600"
                >
                  Browse Jobs →
                </Link>
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-secondary-300 bg-white p-12 text-center">
                <p className="text-secondary-600">
                  No applications yet. Apply to jobs you&apos;re interested in!
                </p>
                <Link
                  to="/jobs"
                  className="mt-2 inline-block font-medium text-primary-700 hover:text-primary-600"
                >
                  Find Jobs →
                </Link>
              </div>
            )
          ) : filteredJobs.length === 0 ? (
            <div className="rounded-xl border border-dashed border-secondary-300 bg-white p-12 text-center">
              <h3 className="text-lg font-medium text-secondary-900">No jobs match your search</h3>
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
                {activeTab === 'saved'
                  ? `${filteredJobs.length} saved job${filteredJobs.length !== 1 ? 's' : ''}`
                  : `${filteredJobs.length} application${filteredJobs.length !== 1 ? 's' : ''}`}
              </p>
              <div>
                {activeTab === 'saved'
                  ? filteredJobs.map((job) => (
                      <JobCard
                        key={job.id}
                        job={job}
                        selected={job.id === selectedJobId}
                        onSelect={(selected) => setSelectedJobId(selected.id)}
                      />
                    ))
                  : filteredJobs.map((job) => {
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
                                  className={`shrink-0 rounded-md px-1.5 py-0.5 text-[11px] font-medium capitalize ring-1 ring-inset ${
                                    STATUS_STYLES[job.application_status] || STATUS_STYLES.pending
                                  }`}
                                >
                                  {job.application_status || 'pending'}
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
                          {job.location_city && (
                            <p className="mt-2 pl-[42px] text-sm text-secondary-500">
                              {job.location_city}
                              {job.location_state && `, ${job.location_state}`}
                            </p>
                          )}
                          {formatSalary(job) && (
                            <p className="mt-0.5 pl-[42px] text-sm text-secondary-600">
                              {formatSalary(job)}
                            </p>
                          )}
                          <div className="mt-2 flex items-center justify-between pl-[42px]">
                            <span className="text-xs font-medium capitalize text-primary-700">
                              {job.job_type === 'on-site' ? 'On Site' : job.job_type}
                            </span>
                            <span className="text-xs text-secondary-400">
                              {job.applied_at ? `Applied ${formatPostedDate(job.applied_at)}` : ''}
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

      {/* Resumes Section */}
      <section className="mt-10">
        <div className="mb-4 flex items-center gap-2">
          <FileText className="h-4 w-4 text-primary-600" />
          <h2 className="text-lg font-semibold text-secondary-900">My Resumes</h2>
        </div>

        <div className="rounded-xl border border-secondary-200 bg-white p-6">
          {resumesLoading ? (
            <div className="flex items-center justify-center py-4">
              <Loader className="h-6 w-6 animate-spin text-primary-600" />
            </div>
          ) : resumes.length > 0 ? (
            <div className="mb-4 space-y-3">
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
    </div>
  )
}
