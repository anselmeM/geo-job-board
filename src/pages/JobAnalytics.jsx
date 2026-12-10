import { useParams, useNavigate } from 'react-router-dom'
import SimpleLineChart from '../components/SimpleLineChart'
import {
  ArrowLeft,
  BarChart3,
  Calendar,
  Eye,
  FileText,
  Loader2,
  MapPin,
  TrendingUp,
  Users,
} from 'lucide-react'
import { useJobAnalytics, useViewsTimeline } from '../hooks/useAnalytics'
import { useJobApplications, useUpdateApplicationStatus } from '../hooks/useJobs'
import { useToast } from '../contexts/ToastContext'
import resumeService from '../services/resumeService'
import { formatPostedDate } from '../utils/format'

// Window shown in the views timeline (used by both the query and the label).
const VIEWS_TIMELINE_DAYS = 14

const METRIC_CARD = 'bg-white rounded-2xl border border-secondary-200 p-6'

function MetricCard({ icon: Icon, label, value }) {
  return (
    <div className={METRIC_CARD}>
      <div className="flex items-center gap-3">
        <div className="p-2 bg-primary-50 rounded-lg">
          <Icon className="w-5 h-5 text-primary-600" />
        </div>
        <div>
          <p className="font-mono text-[11px] uppercase tracking-wider text-secondary-500">
            {label}
          </p>
          <p className="font-display text-3xl text-secondary-900">{value}</p>
        </div>
      </div>
    </div>
  )
}

export default function JobAnalytics() {
  const { id } = useParams()
  const navigate = useNavigate()

  const { toast } = useToast()
  const { data: analytics, isLoading, error } = useJobAnalytics(id)
  const { data: timeline = [] } = useViewsTimeline(id, VIEWS_TIMELINE_DAYS)
  const { data: jobApplications = [], isLoading: applicationsLoading } = useJobApplications(id)
  const updateStatusMutation = useUpdateApplicationStatus()

  async function handleViewResume(application) {
    if (!application.resumes?.storage_path) return
    try {
      const url = await resumeService.getSignedUrl(application.resumes.storage_path)
      if (url) window.open(url, '_blank', 'noopener,noreferrer')
    } catch {
      toast.error('Could not open resume. Please try again.')
    }
  }

  async function handleStatusChange(applicationId, status) {
    try {
      await updateStatusMutation.mutateAsync({ applicationId, status })
      toast.success('Application updated')
    } catch {
      toast.error('Failed to update application. Please try again.')
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-primary-50 border border-primary-200 rounded-2xl p-4 text-primary-800">
          {error?.message || 'Failed to load analytics'}
        </div>
        <button
          onClick={() => navigate('/employer/jobs')}
          className="mt-4 flex items-center gap-2 text-primary-700 hover:text-primary-600"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Jobs
        </button>
      </div>
    )
  }

  if (!analytics) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <p className="text-secondary-500">Job not found</p>
        <button
          onClick={() => navigate('/employer/jobs')}
          className="mt-4 flex items-center gap-2 text-primary-700 hover:text-primary-600"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Jobs
        </button>
      </div>
    )
  }

  const { job, totalViews, applicationCount, conversionRate, statusBreakdown } = analytics

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      {/* Header */}
      <div className="mb-10">
        <button
          onClick={() => navigate('/employer/jobs')}
          className="flex items-center gap-2 text-secondary-600 hover:text-secondary-900 mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Jobs
        </button>

        <p className="font-mono text-xs uppercase tracking-[0.2em] text-primary-700">Analytics</p>
        <h1 className="mt-2 text-3xl sm:text-4xl text-secondary-900">{job.title}</h1>
        <div className="flex items-center gap-2 text-secondary-600 mt-2">
          <span>{job.company_name}</span>
          {job.location_city && (
            <>
              <span>•</span>
              <MapPin className="w-4 h-4" />
              <span>
                {job.location_city}, {job.location_country}
              </span>
            </>
          )}
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <MetricCard icon={Eye} label="Total Views" value={totalViews} />
        <MetricCard icon={Users} label="Applications" value={applicationCount} />
        <MetricCard icon={TrendingUp} label="Conversion Rate" value={`${conversionRate}%`} />
        <MetricCard icon={BarChart3} label="Active" value={job.is_active ? 'Yes' : 'No'} />
      </div>

      {/* Views Over Time */}
      {timeline.length > 0 && (
        <div className={METRIC_CARD + ' mb-8'}>
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-display text-2xl text-secondary-900">
              <Calendar className="inline w-5 h-5 mr-2 text-primary-600" />
              Views Over Time ({VIEWS_TIMELINE_DAYS} days)
            </h2>
          </div>
          <SimpleLineChart data={timeline} dataKey="views" color="var(--color-primary-500)" />
          <div className="flex justify-between mt-3 font-mono text-[11px] text-secondary-500">
            <span>{timeline[0]?.date}</span>
            <span>{timeline[timeline.length - 1]?.date}</span>
          </div>
        </div>
      )}

      {/* Application Status Breakdown */}
      <div className={METRIC_CARD + ' mb-8'}>
        <h2 className="font-display text-2xl text-secondary-900 mb-4">Application Status</h2>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center p-4 bg-accent-500/10 rounded-xl">
            <p className="font-display text-3xl text-accent-600">{statusBreakdown.pending}</p>
            <p className="font-mono text-[11px] uppercase tracking-wide text-secondary-600">
              Pending
            </p>
          </div>

          <div className="text-center p-4 bg-secondary-100 rounded-xl">
            <p className="font-display text-3xl text-secondary-800">{statusBreakdown.viewed}</p>
            <p className="font-mono text-[11px] uppercase tracking-wide text-secondary-600">
              Viewed
            </p>
          </div>

          <div className="text-center p-4 bg-emerald-50 rounded-xl">
            <p className="font-display text-3xl text-emerald-700">{statusBreakdown.accepted}</p>
            <p className="font-mono text-[11px] uppercase tracking-wide text-secondary-600">
              Accepted
            </p>
          </div>

          <div className="text-center p-4 bg-primary-50 rounded-xl">
            <p className="font-display text-3xl text-primary-700">{statusBreakdown.rejected}</p>
            <p className="font-mono text-[11px] uppercase tracking-wide text-secondary-600">
              Rejected
            </p>
          </div>
        </div>
      </div>

      {/* Applications */}
      <div className={METRIC_CARD + ' mb-8'}>
        <h2 className="font-display text-2xl text-secondary-900 mb-4">Applications</h2>

        {applicationsLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-6 h-6 animate-spin text-primary-600" />
          </div>
        ) : jobApplications.length === 0 ? (
          <p className="text-secondary-500">No applications yet for this job.</p>
        ) : (
          <ul className="divide-y divide-secondary-100">
            {jobApplications.map((application) => (
              <li key={application.id} className="flex flex-wrap items-center gap-3 py-4">
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-secondary-900">
                    {application.profiles?.full_name || application.profiles?.email || 'Candidate'}
                  </p>
                  <p className="text-sm text-secondary-500">
                    {application.profiles?.full_name && application.profiles?.email
                      ? `${application.profiles.email} • `
                      : ''}
                    {application.applied_at
                      ? `Applied ${formatPostedDate(application.applied_at)}`
                      : ''}
                  </p>
                  {application.cover_letter && (
                    <p className="mt-1 line-clamp-2 text-sm text-secondary-600">
                      {application.cover_letter}
                    </p>
                  )}
                </div>

                {application.resumes && (
                  <button
                    type="button"
                    onClick={() => handleViewResume(application)}
                    className="flex items-center gap-1.5 rounded-lg border border-secondary-300 px-3 py-2 text-sm font-medium text-secondary-700 transition-colors hover:bg-secondary-50"
                  >
                    <FileText className="h-4 w-4" aria-hidden="true" />
                    <span className="max-w-[180px] truncate">{application.resumes.filename}</span>
                  </button>
                )}

                <div>
                  <label htmlFor={`application-status-${application.id}`} className="sr-only">
                    Status for{' '}
                    {application.profiles?.full_name || application.profiles?.email || 'candidate'}
                  </label>
                  <select
                    id={`application-status-${application.id}`}
                    value={application.status}
                    onChange={(e) => handleStatusChange(application.id, e.target.value)}
                    disabled={updateStatusMutation.isPending}
                    className="rounded-lg border border-secondary-300 bg-white px-2.5 py-2 text-sm text-secondary-800 focus:border-primary-500 focus:ring-primary-500"
                  >
                    <option value="pending">Pending</option>
                    <option value="viewed">Viewed</option>
                    <option value="accepted">Accepted</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Job Details */}
      <div className={METRIC_CARD}>
        <h2 className="font-display text-2xl text-secondary-900 mb-4">Job Details</h2>

        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-wide text-secondary-500">
              Job Type
            </p>
            <p className="font-medium text-secondary-900 capitalize">{job.job_type}</p>
          </div>

          <div>
            <p className="font-mono text-[11px] uppercase tracking-wide text-secondary-500">
              Salary Range
            </p>
            <p className="font-medium text-secondary-900">
              {job.salary_min && job.salary_max
                ? `$${job.salary_min.toLocaleString()} - $${job.salary_max.toLocaleString()} ${job.salary_currency}`
                : 'Not specified'}
            </p>
          </div>

          <div>
            <p className="font-mono text-[11px] uppercase tracking-wide text-secondary-500">
              Posted
            </p>
            <p className="font-medium text-secondary-900">{formatPostedDate(job.created_at)}</p>
          </div>

          <div>
            <p className="font-mono text-[11px] uppercase tracking-wide text-secondary-500">
              Deadline
            </p>
            <p className="font-medium text-secondary-900">
              {job.application_deadline ? formatPostedDate(job.application_deadline) : 'None'}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
