import { useState } from 'react'
import { geocodingService } from '../services/geocodingService'
import { MapPin } from 'lucide-react'

/**
 * The shared job form body used by both CreateJob and EditJob:
 * Basic Information, Location and Job Details sections.
 *
 * Owns the geocoding state/handler (previously duplicated in both pages).
 * Submit handling and the submit button stay with the page.
 *
 * @param {object}   props.formData      — controlled form state
 * @param {function} props.setFormData   — controlled state setter
 * @param {object}   [props.company]     — linked company profile (renders the linked UI)
 * @param {boolean}  [props.showCompanyHint] — "create a company profile" hint under the company input
 * @param {boolean}  [props.showIsActive]    — is_active toggle (EditJob)
 * @param {boolean}  [props.showPlaceholders]— example placeholders (CreateJob)
 * @param {function} [props.onError]     — report geocoding errors to the page's error banner
 */
export default function JobForm({
  formData,
  setFormData,
  company,
  showCompanyHint = false,
  showIsActive = false,
  showPlaceholders = false,
  onError,
}) {
  const [geocoding, setGeocoding] = useState(false)

  async function handleGeocode() {
    if (!formData.location_address) {
      onError?.('Please enter an address')
      return
    }

    setGeocoding(true)
    onError?.('')

    try {
      const result = await geocodingService.geocodeAddress(formData.location_address)
      if (result) {
        setFormData((prev) => ({
          ...prev,
          latitude: result.lat.toFixed(6),
          longitude: result.lng.toFixed(6),
        }))
      } else {
        onError?.('Could not find location. Please enter coordinates manually.')
      }
    } catch (err) {
      onError?.('Geocoding failed. Please enter coordinates manually.')
      console.error('Geocoding error:', err)
    } finally {
      setGeocoding(false)
    }
  }

  return (
    <>
      {/* Basic Info */}
      <div className="bg-white rounded-2xl border border-secondary-200 p-6">
        <h2 className="font-display text-2xl text-secondary-900 mb-4">Basic Information</h2>

        <div className="space-y-4">
          <div>
            <label htmlFor="job-title" className="block text-sm font-medium text-secondary-700">
              Job Title *
            </label>
            <input
              id="job-title"
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData((prev) => ({ ...prev, title: e.target.value }))}
              className="mt-1 block w-full px-4 py-3 border border-secondary-300 rounded-xl bg-white shadow-sm focus:ring-primary-500 focus:border-primary-500"
              placeholder={showPlaceholders ? 'e.g., Senior Software Engineer' : undefined}
            />
          </div>

          <div>
            <label htmlFor="job-company" className="block text-sm font-medium text-secondary-700">
              Company Name *
            </label>
            {company ? (
              <div className="mt-1 flex items-center gap-3 p-3 bg-primary-50 border border-primary-200 rounded-lg">
                {company.logo_url && (
                  <img
                    src={company.logo_url}
                    alt=""
                    className="w-10 h-10 rounded-lg object-cover"
                  />
                )}
                <div className="flex-1">
                  <p className="font-medium text-primary-900">{company.name}</p>
                  <p className="text-sm text-primary-600">Company profile linked</p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setFormData((prev) => ({ ...prev, company_id: '', company_name: '' }))
                  }
                  className="text-sm text-primary-600 hover:text-primary-800"
                >
                  Change
                </button>
              </div>
            ) : (
              <div className="mt-1">
                <input
                  id="job-company"
                  type="text"
                  required
                  value={formData.company_name}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, company_name: e.target.value }))
                  }
                  className="block w-full px-4 py-3 border border-secondary-300 rounded-xl bg-white shadow-sm focus:ring-primary-500 focus:border-primary-500"
                  placeholder={showPlaceholders ? 'e.g., Acme Inc.' : undefined}
                />
                {showCompanyHint && (
                  <p className="mt-2 text-sm text-secondary-500">
                    <a href="/company" className="text-primary-600 hover:underline">
                      Create a company profile
                    </a>{' '}
                    to link your jobs
                  </p>
                )}
              </div>
            )}
          </div>

          <div>
            <label
              htmlFor="job-description"
              className="block text-sm font-medium text-secondary-700"
            >
              Description *
            </label>
            <textarea
              id="job-description"
              required
              rows={5}
              value={formData.description}
              onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
              className="mt-1 block w-full px-4 py-3 border border-secondary-300 rounded-xl bg-white shadow-sm focus:ring-primary-500 focus:border-primary-500"
              placeholder={
                showPlaceholders
                  ? 'Describe the job responsibilities, requirements, and benefits...'
                  : undefined
              }
            />
          </div>

          {showIsActive && (
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="is_active"
                checked={formData.is_active}
                onChange={(e) => setFormData((prev) => ({ ...prev, is_active: e.target.checked }))}
                className="h-4 w-4 text-primary-600 border-secondary-300 rounded focus:ring-primary-500"
              />
              <label htmlFor="is_active" className="text-sm font-medium text-secondary-700">
                Job is active and visible to candidates
              </label>
            </div>
          )}
        </div>
      </div>

      {/* Location */}
      <div className="bg-white rounded-2xl border border-secondary-200 p-6">
        <h2 className="font-display text-2xl text-secondary-900 mb-4 flex items-center gap-2">
          <MapPin className="h-5 w-5 text-primary-600" />
          Location
        </h2>

        <div className="space-y-4">
          <div>
            <label htmlFor="job-address" className="block text-sm font-medium text-secondary-700">
              Street Address
            </label>
            <div className="mt-1 flex gap-2">
              <input
                id="job-address"
                type="text"
                value={formData.location_address}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, location_address: e.target.value }))
                }
                className="flex-1 block w-full px-4 py-3 border border-secondary-300 rounded-xl bg-white shadow-sm focus:ring-primary-500 focus:border-primary-500"
                placeholder={showPlaceholders ? '123 Main St' : undefined}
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
              <label htmlFor="job-city" className="block text-sm font-medium text-secondary-700">
                City
              </label>
              <input
                id="job-city"
                type="text"
                value={formData.location_city}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, location_city: e.target.value }))
                }
                className="mt-1 block w-full px-4 py-3 border border-secondary-300 rounded-xl bg-white shadow-sm focus:ring-primary-500 focus:border-primary-500"
              />
            </div>
            <div>
              <label htmlFor="job-state" className="block text-sm font-medium text-secondary-700">
                State
              </label>
              <input
                id="job-state"
                type="text"
                value={formData.location_state}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, location_state: e.target.value }))
                }
                className="mt-1 block w-full px-4 py-3 border border-secondary-300 rounded-xl bg-white shadow-sm focus:ring-primary-500 focus:border-primary-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label
                htmlFor="job-latitude"
                className="block text-sm font-medium text-secondary-700"
              >
                Latitude
              </label>
              <input
                id="job-latitude"
                type="text"
                value={formData.latitude}
                onChange={(e) => setFormData((prev) => ({ ...prev, latitude: e.target.value }))}
                className="mt-1 block w-full px-4 py-3 border border-secondary-300 rounded-xl bg-white shadow-sm focus:ring-primary-500 focus:border-primary-500"
                placeholder={showPlaceholders ? '40.7128' : undefined}
              />
            </div>
            <div>
              <label
                htmlFor="job-longitude"
                className="block text-sm font-medium text-secondary-700"
              >
                Longitude
              </label>
              <input
                id="job-longitude"
                type="text"
                value={formData.longitude}
                onChange={(e) => setFormData((prev) => ({ ...prev, longitude: e.target.value }))}
                className="mt-1 block w-full px-4 py-3 border border-secondary-300 rounded-xl bg-white shadow-sm focus:ring-primary-500 focus:border-primary-500"
                placeholder={showPlaceholders ? '-74.0060' : undefined}
              />
            </div>
            <div>
              <label htmlFor="job-country" className="block text-sm font-medium text-secondary-700">
                Country
              </label>
              <input
                id="job-country"
                type="text"
                value={formData.location_country}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, location_country: e.target.value }))
                }
                className="mt-1 block w-full px-4 py-3 border border-secondary-300 rounded-xl bg-white shadow-sm focus:ring-primary-500 focus:border-primary-500"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Job Details */}
      <div className="bg-white rounded-2xl border border-secondary-200 p-6">
        <h2 className="font-display text-2xl text-secondary-900 mb-4">Job Details</h2>

        <div className="space-y-4">
          <div>
            <p id="job-type-label" className="block text-sm font-medium text-secondary-700">
              Job Type *
            </p>
            <div
              role="group"
              aria-labelledby="job-type-label"
              className="mt-2 grid grid-cols-3 gap-3"
            >
              {['on-site', 'hybrid', 'remote'].map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setFormData((prev) => ({ ...prev, job_type: type }))}
                  aria-pressed={formData.job_type === type}
                  className={`p-3 border-2 rounded-xl text-center capitalize transition-all ${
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
              <label
                htmlFor="job-salary-min"
                className="block text-sm font-medium text-secondary-700"
              >
                Min Salary
              </label>
              <input
                id="job-salary-min"
                type="number"
                value={formData.salary_min}
                onChange={(e) => setFormData((prev) => ({ ...prev, salary_min: e.target.value }))}
                className="mt-1 block w-full px-4 py-3 border border-secondary-300 rounded-xl bg-white shadow-sm focus:ring-primary-500 focus:border-primary-500"
                placeholder={showPlaceholders ? '50000' : undefined}
              />
            </div>
            <div>
              <label
                htmlFor="job-salary-max"
                className="block text-sm font-medium text-secondary-700"
              >
                Max Salary
              </label>
              <input
                id="job-salary-max"
                type="number"
                value={formData.salary_max}
                onChange={(e) => setFormData((prev) => ({ ...prev, salary_max: e.target.value }))}
                className="mt-1 block w-full px-4 py-3 border border-secondary-300 rounded-xl bg-white shadow-sm focus:ring-primary-500 focus:border-primary-500"
                placeholder={showPlaceholders ? '80000' : undefined}
              />
            </div>
            <div>
              <label
                htmlFor="job-currency"
                className="block text-sm font-medium text-secondary-700"
              >
                Currency
              </label>
              <select
                id="job-currency"
                value={formData.salary_currency}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, salary_currency: e.target.value }))
                }
                className="mt-1 block w-full px-4 py-3 border border-secondary-300 rounded-xl bg-white shadow-sm focus:ring-primary-500 focus:border-primary-500"
              >
                <option value="USD">USD</option>
                <option value="EUR">EUR</option>
                <option value="GBP">GBP</option>
                <option value="CAD">CAD</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="job-deadline" className="block text-sm font-medium text-secondary-700">
              Application Deadline
            </label>
            <input
              id="job-deadline"
              type="date"
              value={formData.application_deadline}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, application_deadline: e.target.value }))
              }
              className="mt-1 block w-full px-4 py-3 border border-secondary-300 rounded-xl bg-white shadow-sm focus:ring-primary-500 focus:border-primary-500"
            />
          </div>
        </div>
      </div>
    </>
  )
}
