import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import companyService from '../services/companyService'
import { useCompany } from '../hooks/useCompany'
import { useQueryClient } from '@tanstack/react-query'
import { useToast } from '../contexts/ToastContext'
import { Briefcase, Building2, Globe, Loader2, Save, Upload, Users } from 'lucide-react'

const COMPANY_SIZES = [
  { value: '1-10', label: '1-10 employees' },
  { value: '11-50', label: '11-50 employees' },
  { value: '51-200', label: '51-200 employees' },
  { value: '201-500', label: '201-500 employees' },
  { value: '501-1000', label: '501-1000 employees' },
  { value: '1000+', label: '1000+ employees' },
]

const INDUSTRIES = [
  'Technology',
  'Healthcare',
  'Finance',
  'Education',
  'Retail',
  'Manufacturing',
  'Consulting',
  'Marketing',
  'Real Estate',
  'Media',
  'Hospitality',
  'Other',
]

export default function CompanyProfile() {
  const { user, profile } = useAuth()
  const navigate = useNavigate()

  const { data: company, isLoading } = useCompany()
  const queryClient = useQueryClient()
  const { toast } = useToast()

  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    website: '',
    size: '',
    industry: [],
  })
  const [logoFile, setLogoFile] = useState(null)
  const [logoPreview, setLogoPreview] = useState('')

  useEffect(() => {
    if (!profile) return

    if (profile.role !== 'employer') {
      navigate('/dashboard')
      return
    }
  }, [profile])

  useEffect(() => {
    if (company) {
      setFormData({
        name: company.name || '',
        description: company.description || '',
        website: company.website || '',
        size: company.size || '',
        industry: company.industry || [],
      })
      setLogoPreview(company.logo_url || '')
    }
  }, [company])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleIndustryToggle = (industry) => {
    setFormData((prev) => ({
      ...prev,
      industry: prev.industry.includes(industry)
        ? prev.industry.filter((i) => i !== industry)
        : [...prev.industry, industry],
    }))
  }

  const handleLogoChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      setLogoFile(file)
      setLogoPreview(URL.createObjectURL(file))
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSaving(true)

    try {
      let logoUrl = company?.logo_url || ''

      // Upload logo if new file selected
      if (logoFile) {
        logoUrl = await companyService.uploadLogo(logoFile, user.id)
      }

      const companyData = {
        employerId: user.id,
        name: formData.name,
        description: formData.description,
        website: formData.website,
        size: formData.size,
        industry: formData.industry,
        logo_url: logoUrl,
      }

      if (company) {
        // Update existing company
        await companyService.updateCompany(company.id, companyData)
      } else {
        // Create new company
        await companyService.createCompany(companyData)
      }

      // Refresh the company data
      queryClient.invalidateQueries({ queryKey: ['company', user.id] })
      toast.success('Company profile saved successfully!')
    } catch (err) {
      console.error('Error saving company:', err)
      setError(err.message || 'Failed to save company profile')
    } finally {
      setSaving(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl text-secondary-900">Company Profile</h1>
        <p className="text-secondary-600 mt-1">
          Manage your company information that's shown on job postings
        </p>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Logo Section */}
        <div className="bg-white rounded-2xl border border-secondary-200 p-6">
          <h2 className="font-display text-2xl text-secondary-900 mb-4">Company Logo</h2>
          <div className="flex items-center gap-6">
            <div className="w-24 h-24 rounded-lg bg-secondary-100 border-2 border-dashed border-secondary-300 flex items-center justify-center overflow-hidden">
              {logoPreview ? (
                <img src={logoPreview} alt="Company logo" className="w-full h-full object-cover" />
              ) : (
                <Building2 className="w-8 h-8 text-secondary-400" />
              )}
            </div>
            <div>
              <label className="inline-flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg cursor-pointer hover:bg-primary-700 transition-colors">
                <Upload className="w-4 h-4" />
                Upload Logo
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleLogoChange}
                  className="hidden"
                />
              </label>
              <p className="text-sm text-secondary-500 mt-2">Recommended: 200x200px, max 2MB</p>
            </div>
          </div>
        </div>

        {/* Basic Info Section */}
        <div className="bg-white rounded-2xl border border-secondary-200 p-6">
          <h2 className="font-display text-2xl text-secondary-900 mb-4">Basic Information</h2>

          <div className="space-y-4">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-secondary-700 mb-1">
                Company Name *
              </label>
              <input
                type="text"
                id="name"
                name="name"
                required
                value={formData.name}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-secondary-300 rounded-xl bg-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                placeholder="Enter company name"
              />
            </div>

            <div>
              <label
                htmlFor="description"
                className="block text-sm font-medium text-secondary-700 mb-1"
              >
                Description
              </label>
              <textarea
                id="description"
                name="description"
                rows={4}
                value={formData.description}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-secondary-300 rounded-xl bg-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                placeholder="Tell candidates about your company..."
              />
            </div>

            <div>
              <label
                htmlFor="website"
                className="block text-sm font-medium text-secondary-700 mb-1"
              >
                <Globe className="inline w-4 h-4 mr-1" />
                Website
              </label>
              <input
                type="url"
                id="website"
                name="website"
                value={formData.website}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-secondary-300 rounded-xl bg-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                placeholder="https://example.com"
              />
            </div>
          </div>
        </div>

        {/* Company Details Section */}
        <div className="bg-white rounded-2xl border border-secondary-200 p-6">
          <h2 className="font-display text-2xl text-secondary-900 mb-4">Company Details</h2>

          <div className="space-y-4">
            <div>
              <label htmlFor="size" className="block text-sm font-medium text-secondary-700 mb-1">
                <Users className="inline w-4 h-4 mr-1" />
                Company Size
              </label>
              <select
                id="size"
                name="size"
                value={formData.size}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-secondary-300 rounded-xl bg-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              >
                <option value="">Select company size</option>
                {COMPANY_SIZES.map((size) => (
                  <option key={size.value} value={size.value}>
                    {size.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-secondary-700 mb-2">
                <Briefcase className="inline w-4 h-4 mr-1" />
                Industries
              </label>
              <div className="flex flex-wrap gap-2">
                {INDUSTRIES.map((industry) => (
                  <button
                    key={industry}
                    type="button"
                    onClick={() => handleIndustryToggle(industry)}
                    className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                      formData.industry.includes(industry)
                        ? 'bg-primary-100 text-primary-700 border border-primary-300'
                        : 'bg-secondary-100 text-secondary-700 border border-secondary-200 hover:border-secondary-300'
                    }`}
                  >
                    {industry}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-6 py-3 bg-primary-600 text-white font-medium rounded-full hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {saving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                Save Company Profile
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}
