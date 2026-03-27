import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { jobService, geocodingService } from '../services/jobService'
import companyService from '../services/companyService'
import { MapPin, DollarSign, Calendar, Briefcase, Loader, Building2 } from 'lucide-react'

export default function CreateJob() {
  const { user } = useAuth()
  const navigate = useNavigate()
  
  const [loading, setLoading] = useState(false)
  const [geocoding, setGeocoding] = useState(false)
  const [error, setError] = useState('')
  const [company, setCompany] = useState(null)
  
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
    loadCompanyProfile()
  }, [])

  async function loadCompanyProfile() {
    try {
      const companyData = await companyService.getCompanyByEmployer(user.id)
      if (companyData) {
        setCompany(companyData)
        setFormData(prev => ({
          ...prev,
          company_name: companyData.name,
          company_id: companyData.id,
        }))
      }
    } catch (err) {
      console.log('No company profile found')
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
      
      // Only include company_id if one is selected
      if (formData.company_id) {
        jobData.company_id = formData.company_id
      }
      
      await jobService.createJob(jobData, user.id)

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
                placeholder="e.g., Senior Software Engineer"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-secondary-700">Company Name *</label>
              {company ? (
                <div className="mt-1 flex items-center gap-3 p-3 bg-primary-50 border border-primary-200 rounded-lg">
                  {company.logo_url && (
                    <img src={company.logo_url} alt="" className="w-10 h-10 rounded-lg object-cover" />
                  )}
                  <div className="flex-1">
                    <p className="font-medium text-primary-900">{company.name}</p>
                    <p className="text-sm text-primary-600">Company profile linked</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setFormData(prev => ({ ...prev, company_id: '', company_name: '' }))}
                    className="text-sm text-primary-600 hover:text-primary-800"
                  >
                    Change
                  </button>
                </div>
              ) : (
                <div className="mt-1">
                  <input
                    type="text"
                    required
                    value={formData.company_name}
                    onChange={e => setFormData(prev => ({ ...prev, company_name: e.target.value }))}
                    className="block w-full px-4 py-3 border border-secondary-300 rounded-lg shadow-sm focus:ring-primary-500 focus:border-primary-500"
                    placeholder="e.g., Acme Inc."
                  />
                  <p className="mt-2 text-sm text-secondary-500">
                    <a href="/company" className="text-primary-600 hover:underline">Create a company profile</a> to link your jobs
                  </p>
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-secondary-700">Description *</label>
              <textarea
                required
                rows={5}
                value={formData.description}
                onChange={e => setFormData(prev => ({ ...prev, description: e.target.value }))}
                className="mt-1 block w-full px-4 py-3 border border-secondary-300 rounded-lg shadow-sm focus:ring-primary-500 focus:border-primary-500"
                placeholder="Describe the job responsibilities, requirements, and benefits..."
              />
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
                  placeholder="123 Main St"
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
                  placeholder="40.7128"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700">Longitude</label>
                <input
                  type="text"
                  value={formData.longitude}
                  onChange={e => setFormData(prev => ({ ...prev, longitude: e.target.value }))}
                  className="mt-1 block w-full px-4 py-3 border border-secondary-300 rounded-lg shadow-sm focus:ring-primary-500 focus:border-primary-500"
                  placeholder="-74.0060"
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
                  placeholder="50000"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700">Max Salary</label>
                <input
                  type="number"
                  value={formData.salary_max}
                  onChange={e => setFormData(prev => ({ ...prev, salary_max: e.target.value }))}
                  className="mt-1 block w-full px-4 py-3 border border-secondary-300 rounded-lg shadow-sm focus:ring-primary-500 focus:border-primary-500"
                  placeholder="80000"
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
