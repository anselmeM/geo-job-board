import { memo } from 'react'
import { Link } from 'react-router-dom'
import { MapPin, Home, DollarSign, Calendar, ArrowUpRight } from 'lucide-react'
import { formatSalary, formatPostedDate } from '../utils/format'

const JOB_TYPE_STYLES = {
  remote: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
  hybrid: 'bg-accent-500/10 text-accent-600 ring-accent-500/30',
  'on-site': 'bg-primary-50 text-primary-700 ring-primary-200',
}

const JobCard = memo(function JobCard({ job }) {
  return (
    <Link
      to={`/jobs/${job.id}`}
      className="group block bg-white rounded-xl border border-secondary-200 p-5 transition-all hover:border-secondary-400 hover:shadow-md"
    >
      <div className="flex justify-between items-start gap-4">
        <div className="min-w-0">
          <h3 className="text-lg font-semibold text-secondary-900 group-hover:text-primary-700 transition-colors">
            {job.title}
          </h3>
          <p className="text-secondary-600">{job.company_name}</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span
            className={`px-2 py-0.5 font-mono text-[11px] uppercase tracking-wide rounded-full ring-1 ring-inset ${
              JOB_TYPE_STYLES[job.job_type] || JOB_TYPE_STYLES['on-site']
            }`}
          >
            {job.job_type === 'on-site' ? 'On Site' : job.job_type}
          </span>
          <ArrowUpRight
            className="h-4 w-4 text-secondary-400 group-hover:text-primary-600 transition-colors"
            aria-hidden="true"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-x-4 gap-y-2 mt-4 text-sm text-secondary-500">
        {job.location_city && (
          <span className="flex items-center gap-1">
            <MapPin className="h-4 w-4" />
            {job.location_city}
            {job.location_state && `, ${job.location_state}`}
          </span>
        )}
        {job.job_type === 'remote' && (
          <span className="flex items-center gap-1">
            <Home className="h-4 w-4" />
            Remote
          </span>
        )}
        {formatSalary(job) && (
          <span className="flex items-center gap-1">
            <DollarSign className="h-4 w-4" />
            {formatSalary(job)}
          </span>
        )}
        {job.application_deadline && (
          <span className="flex items-center gap-1">
            <Calendar className="h-4 w-4" />
            Due {formatPostedDate(job.application_deadline)}
          </span>
        )}
      </div>
    </Link>
  )
})

export default JobCard
