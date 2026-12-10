import { memo } from 'react'
import { Link } from 'react-router-dom'
import { MapPin, Home, DollarSign, Calendar, ArrowUpRight } from 'lucide-react'
import { formatSalary, formatPostedDate } from '../utils/format'

const JOB_TYPE_STYLES = {
  remote: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
  hybrid: 'bg-accent-500/10 text-accent-600 ring-accent-500/30',
  'on-site': 'bg-primary-50 text-primary-700 ring-primary-200',
}

const JobCard = memo(function JobCard({ job, selected = false, onSelect }) {
  const salary = formatSalary(job)
  const content = (
    <>
      <div className="flex justify-between items-start gap-4">
        <div className="min-w-0">
          <h3 className="text-base font-semibold leading-snug text-secondary-900 transition-colors group-hover:text-primary-700">
            {job.title}
          </h3>
          <p className="mt-0.5 text-sm text-secondary-500">{job.company_name}</p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <span
            className={`rounded-md px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${
              JOB_TYPE_STYLES[job.job_type] || JOB_TYPE_STYLES['on-site']
            }`}
          >
            {job.job_type === 'on-site' ? 'On Site' : job.job_type}
          </span>
          {!onSelect && (
            <ArrowUpRight
              className="h-4 w-4 text-secondary-400 transition-colors group-hover:text-primary-600"
              aria-hidden="true"
            />
          )}
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm text-secondary-500">
        {job.location_city && (
          <span className="flex items-center gap-1">
            <MapPin className="h-4 w-4" aria-hidden="true" />
            {job.location_city}
            {job.location_state && `, ${job.location_state}`}
          </span>
        )}
        {job.job_type === 'remote' && (
          <span className="flex items-center gap-1">
            <Home className="h-4 w-4" aria-hidden="true" />
            Remote
          </span>
        )}
        {salary && (
          <span className="flex items-center gap-1 font-medium text-secondary-800">
            <DollarSign className="h-4 w-4" aria-hidden="true" />
            {salary}
          </span>
        )}
        {job.application_deadline && (
          <span className="flex items-center gap-1">
            <Calendar className="h-4 w-4" aria-hidden="true" />
            Due {formatPostedDate(job.application_deadline)}
          </span>
        )}
      </div>
    </>
  )

  const className = `group block w-full rounded-xl border p-4 text-left transition-all ${
    selected
      ? 'border-primary-600 bg-primary-50 ring-1 ring-primary-600'
      : 'border-secondary-200 bg-white hover:border-secondary-300 hover:shadow-sm'
  }`

  // Selection mode (job search master-detail): a toggle button that previews
  // the job in the side panel instead of navigating. Default mode (saved
  // jobs, mobile drawer) stays a plain link to the detail page.
  if (onSelect) {
    return (
      <button
        type="button"
        onClick={() => onSelect(job)}
        aria-pressed={selected}
        className={className}
      >
        {content}
      </button>
    )
  }

  return (
    <Link to={`/jobs/${job.id}`} className={className}>
      {content}
    </Link>
  )
})

export default JobCard
