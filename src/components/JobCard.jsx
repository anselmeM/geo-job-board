import { memo } from 'react'
import { Link } from 'react-router-dom'
import { MapPin, Home, DollarSign, Calendar } from 'lucide-react'
import { formatSalary, formatPostedDate } from '../utils/format'

const JobCard = memo(function JobCard({ job }) {
  return (
    <Link
      to={`/jobs/${job.id}`}
      className="block bg-white rounded-xl shadow-sm p-5 border border-secondary-100 hover:shadow-md transition-shadow"
    >
      <div className="flex justify-between items-start">
        <div>
          <h3 className="text-lg font-semibold text-secondary-900">{job.title}</h3>
          <p className="text-secondary-600">{job.company_name}</p>
        </div>
        <span
          className={`px-2 py-1 text-xs rounded-full ${
            job.job_type === 'remote'
              ? 'bg-green-100 text-green-700'
              : job.job_type === 'hybrid'
                ? 'bg-amber-100 text-amber-700'
                : 'bg-blue-100 text-blue-700'
          }`}
        >
          {job.job_type === 'on-site' ? 'On Site' : job.job_type}
        </span>
      </div>

      <div className="flex flex-wrap gap-3 mt-3 text-sm text-secondary-500">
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
