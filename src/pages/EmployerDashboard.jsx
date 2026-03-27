import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { jobService } from '../services/jobService'
import { MapPin, DollarSign, Calendar, Eye, Edit, Trash2, Plus, Loader, BarChart3 } from 'lucide-react'

export default function EmployerDashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [deleting, setDeleting] = useState(null)

  useEffect(() => {
    loadJobs()
  }, [user])

  async function loadJobs() {
    if (!user) return
    try {
      const data = await jobService.getEmployerJobs(user.id)
      setJobs(data)
    } catch (error) {
      console.error('Error loading jobs:', error)
    } finally {
      setLoading(false)
    }
  }

  async function handleDelete(jobId) {
    if (!confirm('Are you sure you want to delete this job?')) return
    
    setDeleting(jobId)
    try {
      await jobService.deleteJob(jobId)
      setJobs(jobs.filter(j => j.id !== jobId))
    } catch (error) {
      console.error('Error deleting job:', error)
    } finally {
      setDeleting(null)
    }
  }

  function formatSalary(job) {
    if (!job.salary_min && !job.salary_max) return 'Not specified'
    const currency = job.salary_currency || 'USD'
    if (job.salary_min && job.salary_max) {
      return `${currency} ${job.salary_min.toLocaleString()} - ${job.salary_max.toLocaleString()}`
    }
    if (job.salary_min) return `From ${currency} ${job.salary_min.toLocaleString()}`
    return `Up to ${currency} ${job.salary_max.toLocaleString()}`
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader className="h-8 w-8 animate-spin text-primary-600" />
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-secondary-900">My Job Listings</h1>
          <p className="text-secondary-500">Manage your posted jobs</p>
        </div>
        <button
          onClick={() => navigate('/jobs/new')}
          className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
        >
          <Plus className="h-5 w-5" />
          Post New Job
        </button>
      </div>

      {jobs.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm p-12 border border-secondary-100 text-center">
          <div className="bg-secondary-100 rounded-full p-4 w-fit mx-auto mb-4">
            <Plus className="h-8 w-8 text-secondary-400" />
          </div>
          <h3 className="text-lg font-medium text-secondary-900">No jobs posted yet</h3>
          <p className="text-secondary-500 mt-1 mb-4">Start by posting your first job listing</p>
          <button
            onClick={() => navigate('/jobs/new')}
            className="inline-flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
          >
            <Plus className="h-5 w-5" />
            Post a Job
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {jobs.map(job => (
            <div
              key={job.id}
              className="bg-white rounded-xl shadow-sm p-6 border border-secondary-100 hover:shadow-md transition-shadow"
            >
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <h3 className="text-lg font-semibold text-secondary-900">{job.title}</h3>
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      job.is_active 
                        ? 'bg-green-100 text-green-700' 
                        : 'bg-secondary-100 text-secondary-600'
                    }`}>
                      {job.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  <p className="text-secondary-600">{job.company_name}</p>
                  
                  <div className="flex flex-wrap gap-4 mt-3 text-sm text-secondary-500">
                    <span className="flex items-center gap-1">
                      <MapPin className="h-4 w-4" />
                      {job.location_city || 'Remote'}
                      {job.location_state && `, ${job.location_state}`}
                    </span>
                    <span className="flex items-center gap-1">
                      <DollarSign className="h-4 w-4" />
                      {formatSalary(job)}
                    </span>
                    <span className="capitalize flex items-center gap-1">
                      {job.job_type === 'on-site' ? 'On Site' : job.job_type}
                    </span>
                    {job.application_deadline && (
                      <span className="flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        Due: {new Date(job.application_deadline).toLocaleDateString()}
                      </span>
                    )}
                    <span className="flex items-center gap-1">
                      <Eye className="h-4 w-4" />
                      {job.view_count || 0} views
                    </span>
                  </div>
                </div>
                
                <div className="flex items-center gap-2 ml-4">
                  <Link
                    to={`/employer/jobs/${job.id}/analytics`}
                    className="p-2 text-secondary-400 hover:text-purple-600 rounded-lg hover:bg-purple-50"
                    title="View Analytics"
                  >
                    <BarChart3 className="h-5 w-5" />
                  </Link>
                  <Link
                    to={`/jobs/${job.id}/edit`}
                    className="p-2 text-secondary-400 hover:text-primary-600 rounded-lg hover:bg-primary-50"
                  >
                    <Edit className="h-5 w-5" />
                  </Link>
                  <Link
                    to={`/jobs/${job.id}`}
                    className="p-2 text-secondary-400 hover:text-secondary-600 rounded-lg hover:bg-secondary-50"
                  >
                    <Eye className="h-5 w-5" />
                  </Link>
                  <button
                    onClick={() => handleDelete(job.id)}
                    disabled={deleting === job.id}
                    className="p-2 text-secondary-400 hover:text-red-600 rounded-lg hover:bg-red-50 disabled:opacity-50"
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
