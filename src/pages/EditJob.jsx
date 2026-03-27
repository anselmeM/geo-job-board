import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { jobService, geocodingService } from '../services/jobService'
import { MapPin, DollarSign, Calendar, Briefcase, Loader, ArrowLeft } from 'lucide-react'

export default function EditJob() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)
  const [geocoding, setGeocoding] = useState(false)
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
    loadJob()
  }, [id])

  async function loadJob() {
    try {
      const job = await jobService.getJobById(id)
      if (!job) {
        setError('Job not found')
        return
      }
      // Check ownership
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
    } catch (err) {
      setError('Failed to load job')
    } finally {
      setFetching(false)
    }
  }

  async function handleGeocode() {
    if (!formData.location_address) {
      setError('Please enter an address')
      return
    }
    
    setGeocoding(true)
    setError('')
    
    try {
      const result = await geocodingService.geocodeAddress(formData.location_address)
      if (result) {
        setFormData(prev => ({
          ...prev,
          latitude: result.lat.toFixed(6),
          longitude: result.lng.toFixed(6),
        }))
      } else {
        setError('Could not find location. Please enter coordinates manually.')
      }
    } catch (err) {
      setError('Geocoding failed. Please enter coordinates manually.')
    } finally {
      setGeocoding(false)
    }
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      await jobService.updateJob(id, {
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

        {/* Basic Info */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-secondary-100">
          <h2 className="text-lg font-semibold text-secondary-900 mb-4">Basic Information</h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-secondary-700">Job Title *</label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={e => setFormData(prev => ({ ...prev, title: e.target.value }))}
                className="mt-1 block w-full px-4 py-3 border border-secondary-300 rounded-lg shadow-sm focus:ring-primary-500 focus:border-primary-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-secondary-700">Company Name *</label>
              <input
                type="text"
                required
                value={formData.company_name}
                onChange={e => setFormData(prev => ({ ...prev, company_name: e.target.value }))}
                className="mt-1 block w-full px-4 py-3 border border-secondary-300 rounded-lg shadow-sm focus:ring-primary-500 focus:border-primary-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-secondary-700">Description *</label>
              <textarea
                required
                rows={5}
                value={formData.description}
                onChange={e => setFormData(prev => ({ ...prev, description: e.target.value }))}
                className="mt-1 block w-full px-4 py-3 border border-secondary-300 rounded-lg shadow-sm focus:ring-primary-500 focus:border-primary-500"
              />
            </div>

            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="is_active"
                checked={formData.is_active}
                onChange={e => setFormData(prev => ({ ...prev, is_active: e.target.checked }))}
                className="h-4 w-4 text-primary-600 border-secondary-300 rounded focus:ring-primary-500"
              />
              <label htmlFor="is_active" className="text-sm font-medium text-secondary-700">
                Job is active and visible to candidates
              </label>
            </div>
          </div>
        </div>

        {/* Location */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-secondary-100">
          <h2 className="text-lg font-semibold text-secondary-900 mb-4 flex items-center gap-2">
            <MapPin className="h-5 w-5 text-primary-600" />
            Location
          </h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-secondary-700">Street Address</label>
              <div className="mt-1 flex gap-2">
                <input
                  type="text"
                  value={formData.location_address}
                  onChange={e => setFormData(prev => ({ ...prev, location_address: e.target.value }))}
                  className="flex-1 block w-full px-4 py-3 border border-secondary-300 rounded-lg shadow-sm focus:ring-primary-500 focus:border-primary-500"
                />
                <button
                  type="button"
                  onClick={handleGeocode}
                  disabled={geocoding}
                  className="px-4 py-2 bg-secondary-100 text-secondary-700 rounded-lg hover:bg-secondary-200 disabled:opacity-50"
                >
                  {geocoding ? 'Searching...' : 'Lookup'}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-secondary-700">City</label>
                <input
                  type="text"
                  value={formData.location_city}
                  onChange={e => setFormData(prev => ({ ...prev, location_city: e.target.value }))}
                  className="mt-1 block w-full px-4 py-3 border border-secondary-300 rounded-lg shadow-sm focus:ring-primary-500 focus:border-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700">State</label>
                <input
                  type="text"
                  value={formData.location_state}
                  onChange={e => setFormData(prev => ({ ...prev, location_state: e.target.value }))}
                  className="mt-1 block w-full px-4 py-3 border border-secondary-300 rounded-lg shadow-sm focus:ring-primary-500 focus:border-primary-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-secondary-700">Latitude</label>
                <input
                  type="text"
                  value={formData.latitude}
                  onChange={e => setFormData(prev => ({ ...prev, latitude: e.target.value }))}
                  className="mt-1 block w-full px-4 py-3 border border-secondary-300 rounded-lg shadow-sm focus:ring-primary-500 focus:border-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700">Longitude</label>
                <input
                  type="text"
                  value={formData.longitude}
                  onChange={e => setFormData(prev => ({ ...prev, longitude: e.target.value }))}
                  className="mt-1 block w-full px-4 py-3 border border-secondary-300 rounded-lg shadow-sm focus:ring-primary-500 focus:border-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700">Country</label>
                <input
                  type="text"
                  value={formData.location_country}
                  onChange={e => setFormData(prev => ({ ...prev, location_country: e.target.value }))}
                  className="mt-1 block w-full px-4 py-3 border border-secondary-300 rounded-lg shadow-sm focus:ring-primary-500 focus:border-primary-500"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Job Type & Salary */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-secondary-100">
          <h2 className="text-lg font-semibold text-secondary-900 mb-4">Job Details</h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-secondary-700">Job Type *</label>
              <div className="mt-2 grid grid-cols-3 gap-3">
                {['on-site', 'hybrid', 'remote'].map(type => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setFormData(prev => ({ ...prev, job_type: type }))}
                    className={`p-3 border-2 rounded-lg text-center capitalize transition-all ${
                      formData.job_type === type
                        ? 'border-primary-500 bg-primary-50 text-primary-700'
                        : 'border-secondary-200 hover:border-secondary-300'
                    }`}
                  >
                    {type === 'on-site' ? 'On Site' : type}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-secondary-700">Min Salary</label>
                <input
                  type="number"
                  value={formData.salary_min}
                  onChange={e => setFormData(prev => ({ ...prev, salary_min: e.target.value }))}
                  className="mt-1 block w-full px-4 py-3 border border-secondary-300 rounded-lg shadow-sm focus:ring-primary-500 focus:border-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700">Max Salary</label>
                <input
                  type="number"
                  value={formData.salary_max}
                  onChange={e => setFormData(prev => ({ ...prev, salary_max: e.target.value }))}
                  className="mt-1 block w-full px-4 py-3 border border-secondary-300 rounded-lg shadow-sm focus:ring-primary-500 focus:border-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700">Currency</label>
                <select
                  value={formData.salary_currency}
                  onChange={e => setFormData(prev => ({ ...prev, salary_currency: e.target.value }))}
                  className="mt-1 block w-full px-4 py-3 border border-secondary-300 rounded-lg shadow-sm focus:ring-primary-500 focus:border-primary-500"
                >
                  <option value="USD">USD</option>
                  <option value="EUR">EUR</option>
                  <option value="GBP">GBP</option>
                  <option value="CAD">CAD</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-secondary-700">Application Deadline</label>
              <input
                type="date"
                value={formData.application_deadline}
                onChange={e => setFormData(prev => ({ ...prev, application_deadline: e.target.value }))}
                className="mt-1 block w-full px-4 py-3 border border-secondary-300 rounded-lg shadow-sm focus:ring-primary-500 focus:border-primary-500"
              />
            </div>
          </div>
        </div>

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