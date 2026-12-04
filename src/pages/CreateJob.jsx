import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCreateJob } from '../hooks/useJobs'
import { useCompany } from '../hooks/useCompany'
import { Briefcase, Loader } from 'lucide-react'
import JobForm from '../components/JobForm'

export default function CreateJob() {
  const navigate = useNavigate()
  const { data: company } = useCompany()
  const createMutation = useCreateJob()

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [formData, setFormData] = useState({
    title: '',
    company_name: '',
    company_id: '',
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
  })

  useEffect(() => {
    if (company) {
      setFormData((prev) => ({
        ...prev,
        company_name: company.name,
        company_id: company.id,
      }))
    }
  }, [company])

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const jobData = {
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
      }

      if (formData.company_id) {
        jobData.company_id = formData.company_id
      }

      await createMutation.mutateAsync(jobData)

      navigate('/dashboard')
    } catch (err) {
      console.error('Create job error:', err)
      setError(err.message || 'Failed to create job')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="text-2xl font-bold text-secondary-900 mb-6">Post a New Job</h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        <JobForm
          formData={formData}
          setFormData={setFormData}
          company={company}
          showCompanyHint
          showPlaceholders
          onError={setError}
        />

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className="w-full flex justify-center items-center gap-2 py-4 px-6 border border-transparent rounded-lg shadow-sm text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {loading ? (
            <>
              <Loader className="h-5 w-5 animate-spin" />
              Posting Job...
            </>
          ) : (
            <>
              <Briefcase className="h-5 w-5" />
              Post Job
            </>
          )}
        </button>
      </form>
    </div>
  )
}
