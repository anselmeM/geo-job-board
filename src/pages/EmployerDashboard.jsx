import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useEmployerJobs, useDeleteJob } from '../hooks/useJobs'
import { useToast } from '../contexts/ToastContext'
import { formatSalary, formatPostedDate } from '../utils/format'
import {
  BarChart3,
  Calendar,
  DollarSign,
  Edit,
  Eye,
  Loader,
  MapPin,
  Plus,
  Trash2,
} from 'lucide-react'

const ACTION =
  'p-2 text-secondary-400 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed'

export default function EmployerDashboard() {
  const navigate = useNavigate()
  const { toast } = useToast()
  const { data: jobs = [], isLoading } = useEmployerJobs()
  const deleteMutation = useDeleteJob()
  const [deleting, setDeleting] = useState(null)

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
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-primary-700">Employer</p>
          <h1 className="mt-2 text-3xl sm:text-4xl text-secondary-900">My Job Listings</h1>
          <p className="mt-1 text-secondary-600">Manage your posted jobs</p>
        </div>
        <button
          onClick={() => navigate('/jobs/new')}
          className="flex items-center gap-2 px-5 py-2.5 bg-primary-600 text-white rounded-full hover:bg-primary-700 transition-colors"
        >
          <Plus className="h-5 w-5" />
          Post New Job
        </button>
      </div>

      {jobs.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-secondary-300 p-12 text-center">
          <div className="bg-secondary-100 rounded-full p-4 w-fit mx-auto mb-4">
            <Plus className="h-8 w-8 text-secondary-400" />
          </div>
          <h3 className="text-lg font-medium text-secondary-900">No jobs posted yet</h3>
          <p className="text-secondary-600 mt-1 mb-4">Start by posting your first job listing</p>
          <button
            onClick={() => navigate('/jobs/new')}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary-600 text-white rounded-full hover:bg-primary-700 transition-colors"
          >
            <Plus className="h-5 w-5" />
            Post a Job
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {jobs.map((job) => (
            <div
              key={job.id}
              className="bg-white rounded-2xl border border-secondary-200 p-6 transition-colors hover:border-secondary-400"
            >
              <div className="flex justify-between items-start gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-3">
                    <h3 className="text-lg font-semibold text-secondary-900">{job.title}</h3>
                    <span
                      className={`px-2 py-0.5 font-mono text-[11px] uppercase tracking-wide rounded-full ring-1 ring-inset ${
                        job.is_active
                          ? 'bg-emerald-50 text-emerald-800 ring-emerald-200'
                          : 'bg-secondary-100 text-secondary-600 ring-secondary-300'
                      }`}
                    >
                      {job.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  <p className="text-secondary-600">{job.company_name}</p>

                  <div className="flex flex-wrap gap-x-4 gap-y-2 mt-3 text-sm text-secondary-500">
                    <span className="flex items-center gap-1">
                      <MapPin className="h-4 w-4" />
                      {job.location_city || 'Remote'}
                      {job.location_state && `, ${job.location_state}`}
                    </span>
                    <span className="flex items-center gap-1">
                      <DollarSign className="h-4 w-4" />
                      {formatSalary(job, 'Not specified')}
                    </span>
                    <span className="capitalize flex items-center gap-1">
                      {job.job_type === 'on-site' ? 'On Site' : job.job_type}
                    </span>
                    {job.application_deadline && (
                      <span className="flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        Due: {formatPostedDate(job.application_deadline)}
                      </span>
                    )}
                    <span className="flex items-center gap-1">
                      <Eye className="h-4 w-4" />
                      {job.view_count || 0} views
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <Link
                    to={`/employer/jobs/${job.id}/analytics`}
                    className={`${ACTION} hover:text-primary-700 hover:bg-primary-50`}
                    title="View Analytics"
                    aria-label={`View analytics for ${job.title}`}
                  >
                    <BarChart3 className="h-5 w-5" />
                  </Link>
                  <Link
                    to={`/jobs/${job.id}/edit`}
                    className={`${ACTION} hover:text-primary-700 hover:bg-primary-50`}
                    aria-label={`Edit ${job.title}`}
                  >
                    <Edit className="h-5 w-5" />
                  </Link>
                  <Link
                    to={`/jobs/${job.id}`}
                    className={`${ACTION} hover:text-secondary-700 hover:bg-secondary-100`}
                    aria-label={`View ${job.title}`}
                  >
                    <Eye className="h-5 w-5" />
                  </Link>
                  <button
                    onClick={() => handleDelete(job.id)}
                    disabled={deleting === job.id}
                    className={`${ACTION} hover:text-primary-700 hover:bg-primary-50`}
                    aria-label={`Delete ${job.title}`}
                  >
                    {deleting === job.id ? (
                      <Loader className="h-5 w-5 animate-spin" />
                    ) : (
                      <Trash2 className="h-5 w-5" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
