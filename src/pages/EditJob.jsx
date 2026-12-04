import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { useJob, useUpdateJob } from '../hooks/useJobs'
import { ArrowLeft, Briefcase, Loader } from 'lucide-react'
import JobForm from '../components/JobForm'

export default function EditJob() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()

  const { data: job, isLoading: fetching } = useJob(id)
  const updateMutation = useUpdateJob()

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [formData, setFormData] = useState({
    title: '',
    company_name: '',
    description: '',
    location_address: '',
    location_city: '',
    location_state: '',
    location_country: 'USA',
    latitude: '',
    longitude: '',
    salary_min: '',
    salary_max: '',
    salary_currency: 'USD',
    job_type: 'on-site',
    application_deadline: '',
    is_active: true,
  })

  useEffect(() => {
    if (job) {
      if (job.employer_id !== user?.id) {
        setError('You can only edit your own jobs')
        return
      }
      setFormData({
        title: job.title || '',
        company_name: job.company_name || '',
        description: job.description || '',
        location_address: job.location_address || '',
        location_city: job.location_city || '',
        location_state: job.location_state || '',
        location_country: job.location_country || 'USA',
        latitude: job.latitude?.toString() || '',
        longitude: job.longitude?.toString() || '',
        salary_min: job.salary_min?.toString() || '',
        salary_max: job.salary_max?.toString() || '',
        salary_currency: job.salary_currency || 'USD',
        job_type: job.job_type || 'on-site',
        application_deadline: job.application_deadline || '',
        is_active: job.is_active ?? true,
      })
    }
  }, [job])

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      await updateMutation.mutateAsync({
        id,
        updates: {
          title: formData.title,
          company_name: formData.company_name,
          description: formData.description,
          location_address: formData.location_address,
          location_city: formData.location_city,
          location_state: formData.location_state,
          location_country: formData.location_country,
          latitude: formData.latitude ? parseFloat(formData.latitude) : null,
          longitude: formData.longitude ? parseFloat(formData.longitude) : null,
          salary_min: formData.salary_min ? parseInt(formData.salary_min) : null,
          salary_max: formData.salary_max ? parseInt(formData.salary_max) : null,
          salary_currency: formData.salary_currency,
          job_type: formData.job_type,
          application_deadline: formData.application_deadline || null,
          is_active: formData.is_active,
        },
      })

      navigate('/employer/jobs')
    } catch (err) {
      setError(err.message || 'Failed to update job')
    } finally {
      setLoading(false)
    }
  }

  if (fetching) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader className="h-8 w-8 animate-spin text-primary-600" />
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
      <button
        onClick={() => navigate('/employer/jobs')}
        className="flex items-center gap-2 text-secondary-600 hover:text-secondary-900 mb-6"
      >
        <ArrowLeft className="h-5 w-5" />
        Back to My Jobs
      </button>

      <h1 className="text-2xl font-bold text-secondary-900 mb-6">Edit Job</h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        <JobForm formData={formData} setFormData={setFormData} showIsActive onError={setError} />

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className="w-full flex justify-center items-center gap-2 py-4 px-6 border border-transparent rounded-lg shadow-sm text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {loading ? (
            <>
              <Loader className="h-5 w-5 animate-spin" />
              Saving Changes...
            </>
          ) : (
            <>
              <Briefcase className="h-5 w-5" />
              Save Changes
            </>
          )}
        </button>
      </form>
    </div>
  )
}
