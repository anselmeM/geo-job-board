import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useAuth } from '../contexts/AuthContext'
import { useToast } from '../contexts/ToastContext'
import { useJob, useToggleFavorite, useSubmitApplication } from '../hooks/useJobs'
import { useResumes } from '../hooks/useResumes'
import { jobService } from '../services/jobService'
import { formatSalary, formatPostedDate } from '../utils/format'
import usePageMeta from '../hooks/usePageMeta'
import {
  ArrowLeft,
  Building,
  Calendar,
  Clock,
  DollarSign,
  FileText,
  Heart,
  Home,
  Loader,
  MapPin,
  Send,
} from 'lucide-react'

const DESCRIPTION_PREVIEW_LENGTH = 160

function JobJsonLd({ job }) {
  if (!job) return null
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title: job.title,
    description: job.description,
    datePosted: job.created_at,
    validThrough: job.application_deadline || undefined,
    employmentType:
      job.job_type === 'full-time'
        ? 'FULL_TIME'
        : job.job_type === 'part-time'
          ? 'PART_TIME'
          : job.job_type === 'contract'
            ? 'CONTRACT'
            : 'OTHER',
    hiringOrganization: {
      '@type': 'Organization',
      name: job.company_name || 'Unknown Company',
    },
    jobLocation:
      job.latitude && job.longitude
        ? {
            '@type': 'Place',
            address: job.location_address || job.location_city || '',
            geo: {
              '@type': 'GeoCoordinates',
              latitude: job.latitude,
              longitude: job.longitude,
            },
          }
        : undefined,
    ...(job.salary_min || job.salary_max
      ? {
          baseSalary: {
            '@type': 'MonetaryAmount',
            currency: job.salary_currency || 'USD',
            value: {
              '@type': 'QuantitativeValue',
              minValue: job.salary_min,
              maxValue: job.salary_max,
              unitText: 'YEAR',
            },
          },
        }
      : {}),
  }
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  )
}

export default function JobDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user, isCandidate } = useAuth()
  const { toast } = useToast()

  const { data: job, isLoading, error: queryError } = useJob(id)

  usePageMeta(job?.title, {
    description: job?.description?.substring(0, DESCRIPTION_PREVIEW_LENGTH),
    type: 'article',
  })

  const [showApplyModal, setShowApplyModal] = useState(false)
  const [coverLetter, setCoverLetter] = useState('')
  const [selectedResume, setSelectedResume] = useState('')

  const queryClient = useQueryClient()

  // Favorite / applied status — fetched once, cached, RLS-scoped.
  const favoriteKey = ['favorite', user?.id, id]
  const appliedKey = ['applied', user?.id, id]
  const { data: isFavorite = false } = useQuery({
    queryKey: favoriteKey,
    queryFn: () => jobService.hasFavorited(user.id, id),
    enabled: !!user && !!job,
  })
  const { data: applied = false } = useQuery({
    queryKey: appliedKey,
    queryFn: () => jobService.hasApplied(user.id, id),
    enabled: !!user && !!job,
  })

  // React Query mutations — invalidation handled in the hooks.
  const toggleFavoriteMutation = useToggleFavorite()
  const submitApplicationMutation = useSubmitApplication()
  const applying = submitApplicationMutation.isPending

  // Resumes for the apply modal (cached + RLS-scoped).
  const { data: resumes = [] } = useResumes()

  useEffect(() => {
    if (user && job) {
      jobService.incrementViewCount(id)
    }
  }, [user, job, id])

  async function toggleFavorite() {
    if (!user) {
      navigate('/login')
      return
    }

    const previous = queryClient.getQueryData(favoriteKey)
    queryClient.setQueryData(favoriteKey, !isFavorite) // optimistic
    try {
      await toggleFavoriteMutation.mutateAsync({ jobId: id, isFavorited: isFavorite })
      queryClient.invalidateQueries({ queryKey: favoriteKey })
    } catch (err) {
      console.error('Error toggling favorite:', err)
      queryClient.setQueryData(favoriteKey, previous) // roll back
      toast.error('Could not update your saved jobs.')
    }
  }

  async function handleApply() {
    if (!user) {
      navigate('/login')
      return
    }

    try {
      await submitApplicationMutation.mutateAsync({
        job_id: id,
        cover_letter: coverLetter || null,
        ...(selectedResume && { resume_id: selectedResume }),
      })
      queryClient.setQueryData(appliedKey, true)
      setShowApplyModal(false)
      toast.success('Application submitted!')
    } catch (err) {
      console.error('Error applying:', err)
      toast.error(err?.message || 'Failed to submit your application. Please try again.')
    }
  }
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader className="h-8 w-8 animate-spin text-primary-600" />
      </div>
    )
  }

  if (queryError || !job) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 text-center">
        <p className="text-secondary-500">{queryError?.message || 'Job not found'}</p>
        <Link to="/jobs" className="text-primary-600 hover:text-primary-700 mt-2 inline-block">
          Back to jobs
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <JobJsonLd job={job} />
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-secondary-600 hover:text-secondary-900 mb-6"
      >
        <ArrowLeft className="h-5 w-5" />
        Back
      </button>

      <div className="bg-white rounded-xl shadow-sm border border-secondary-100 overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-secondary-100">
          {/* Company Info */}
          {job.companies && (
            <div className="mb-4 p-4 bg-secondary-50 rounded-lg flex items-center gap-4">
              {job.companies.logo_url ? (
                <img
                  src={job.companies.logo_url}
                  alt=""
                  className="w-12 h-12 rounded-lg object-cover"
                />
              ) : (
                <div className="w-12 h-12 rounded-lg bg-primary-100 flex items-center justify-center">
                  <Building className="w-6 h-6 text-primary-600" />
                </div>
              )}
              <div>
                <p className="font-medium text-secondary-900">{job.companies.name}</p>
                {job.companies.website && (
                  <a
                    href={job.companies.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-primary-600 hover:text-primary-700"
                  >
                    {job.companies.website.replace(/^https?:\/\//, '')}
                  </a>
                )}
              </div>
            </div>
          )}

          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-2xl font-bold text-secondary-900">{job.title}</h1>
              <p className="text-lg text-secondary-600 mt-1">{job.company_name}</p>
            </div>
            {isCandidate && (
              <button
                onClick={toggleFavorite}
                aria-pressed={isFavorite}
                aria-label={isFavorite ? 'Remove from saved jobs' : 'Save job'}
                className={`p-2 rounded-lg border transition-colors ${
                  isFavorite
                    ? 'bg-red-50 border-red-200 text-red-600'
                    : 'border-secondary-200 text-secondary-400 hover:text-red-500 hover:border-red-200'
                }`}
              >
                <Heart className={`h-6 w-6 ${isFavorite ? 'fill-current' : ''}`} />
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-4 mt-4 text-sm text-secondary-500">
            {job.location_city && (
              <span className="flex items-center gap-1">
                <MapPin className="h-4 w-4" />
                {job.location_city}
                {job.location_state && `, ${job.location_state}`}
              </span>
            )}
            {job.job_type === 'remote' ? (
              <span className="flex items-center gap-1">
                <Home className="h-4 w-4" />
                Remote
              </span>
            ) : (
              <span className="capitalize">
                {job.job_type === 'on-site' ? 'On Site' : job.job_type}
              </span>
            )}
            <span className="flex items-center gap-1">
              <DollarSign className="h-4 w-4" />
              {formatSalary(job, 'Not specified')}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="h-4 w-4" />
              Posted {formatPostedDate(job.created_at)}
            </span>
            {job.application_deadline && (
              <span className="flex items-center gap-1">
                <Calendar className="h-4 w-4" />
                Due {formatPostedDate(job.application_deadline)}
              </span>
            )}
          </div>
        </div>

        {/* Description */}
        <div className="p-6">
          <h2 className="text-lg font-semibold text-secondary-900 mb-4">Job Description</h2>
          <div className="prose prose-secondary max-w-none text-secondary-600 whitespace-pre-wrap">
            {job.description}
          </div>
        </div>

        {/* Actions */}
        <div className="p-6 bg-secondary-50 border-t border-secondary-100">
          {applied ? (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
              <p className="text-green-700 font-medium">You've applied to this job</p>
              <p className="text-green-600 text-sm mt-1">Check your dashboard for status updates</p>
            </div>
          ) : isCandidate && user ? (
            <button
              onClick={() => setShowApplyModal(true)}
              className="w-full flex justify-center items-center gap-2 py-3 px-6 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
            >
              <Send className="h-5 w-5" />
              Apply Now
            </button>
          ) : isCandidate ? (
            <Link
              to="/login"
              className="block w-full text-center py-3 px-6 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
            >
              Sign in to Apply
            </Link>
          ) : null}
        </div>
      </div>

      {/* Apply Modal */}
      {showApplyModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-lg w-full p-6">
            <h3 className="text-xl font-bold text-secondary-900 mb-4">Apply to {job.title}</h3>
            <p className="text-secondary-500 mb-4">at {job.company_name}</p>

            {/* Resume Selection */}
            {resumes.length > 0 && (
              <div className="mb-4">
                <label
                  htmlFor="apply-resume"
                  className="block text-sm font-medium text-secondary-700 mb-2"
                >
                  <FileText className="w-4 h-4 inline mr-1" />
                  Attach Resume (optional)
                </label>
                <select
                  id="apply-resume"
                  value={selectedResume}
                  onChange={(e) => setSelectedResume(e.target.value)}
                  className="w-full px-4 py-3 border border-secondary-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                >
                  <option value="">No resume attached</option>
                  {resumes.map((resume) => (
                    <option key={resume.id} value={resume.id}>
                      {resume.filename} {resume.is_primary ? '(Primary)' : ''}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="mb-4">
              <label
                htmlFor="apply-cover-letter"
                className="block text-sm font-medium text-secondary-700 mb-2"
              >
                Cover Letter (optional)
              </label>
              <textarea
                id="apply-cover-letter"
                rows={4}
                value={coverLetter}
                onChange={(e) => setCoverLetter(e.target.value)}
                className="w-full px-4 py-3 border border-secondary-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                placeholder="Tell the employer why you're a great fit..."
              />
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowApplyModal(false)}
                className="flex-1 py-3 px-4 border border-secondary-300 text-secondary-700 rounded-lg hover:bg-secondary-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleApply}
                disabled={applying}
                className="flex-1 flex justify-center items-center gap-2 py-3 px-4 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 transition-colors"
              >
                {applying ? (
                  <>
                    <Loader className="h-5 w-5 animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Send className="h-5 w-5" />
                    Submit Application
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
