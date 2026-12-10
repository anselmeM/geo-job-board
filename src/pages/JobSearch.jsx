import { useState, useEffect, useRef, lazy, Suspense } from 'react'
import { Link } from 'react-router-dom'
import {
  Search,
  Filter,
  Save,
  Loader,
  ChevronDown,
  Map,
  List,
  MapPin,
  Briefcase,
  DollarSign,
  Calendar,
  Clock,
  ArrowRight,
  MousePointerClick,
} from 'lucide-react'
import { useJobs } from '../hooks/useJobs'
import { geocodingService } from '../services/geocodingService'
import { useSavedSearches, useSaveSearch, useDeleteSavedSearch } from '../hooks/useSavedSearches'
import { useAuth } from '../contexts/AuthContext'
import { useToast } from '../contexts/ToastContext'
import SavedSearchList from '../components/SavedSearchList'
import SaveSearchModal from '../components/SaveSearchModal'
import JobFiltersPanel from '../components/JobFiltersPanel'
import { JobListSkeleton } from '../components/Skeletons'
import JobCard from '../components/JobCard'
import { formatSalary, formatPostedDate } from '../utils/format'
import usePageMeta from '../hooks/usePageMeta'

const JobMap = lazy(() => import('../components/JobMap'))

// Stable fallback so `jobs` keeps its identity while the query is loading
// or has failed — a fresh [] each render would re-trigger the accumulation
// effect below forever (setState loop).
const EMPTY_JOBS = []
const EMPTY_SAVED_SEARCHES = []

export default function JobSearch() {
  const { user, isCandidate } = useAuth()
  const { toast } = useToast()

  usePageMeta('Find Jobs', {
    description: 'Search and discover geographic jobs near you with interactive map view.',
  })
  const [showFilters, setShowFilters] = useState(false)
  const [showMap, setShowMap] = useState(true)
  const [mobileView, setMobileView] = useState('list') // 'list' | 'map'
  const [page, setPage] = useState(1)
  const [allJobs, setAllJobs] = useState([])
  const [selectedJobId, setSelectedJobId] = useState(null)
  const panelRef = useRef(null)

  const [filters, setFilters] = useState({
    search: '',
    jobType: 'all',
    salaryMin: '',
    salaryMax: '',
    sortBy: 'created_at',
    sortOrder: 'desc',
    location: '',
    locationLat: null,
    locationLng: null,
    distance: 50,
  })

  const [locationLoading, setLocationLoading] = useState(false)
  const [showSaveModal, setShowSaveModal] = useState(false)

  const { data, isLoading, isFetching } = useJobs(filters, page)
  const jobs = data?.jobs || EMPTY_JOBS
  const total = data?.total || 0
  const hasMore = allJobs.length < total
  const selectedJob = allJobs.find((job) => job.id === selectedJobId) || null

  // Saved searches (React Query owns fetching/caching/invalidation)
  const { data: savedSearches = EMPTY_SAVED_SEARCHES } = useSavedSearches()
  const saveSearchMutation = useSaveSearch()
  const deleteSearchMutation = useDeleteSavedSearch()

  // Accumulate jobs across pages
  useEffect(() => {
    if (page === 1) {
      setAllJobs(jobs)
    } else if (jobs.length > 0) {
      setAllJobs((prev) => {
        const existingIds = new Set(prev.map((j) => j.id))
        const newJobs = jobs.filter((j) => !existingIds.has(j.id))
        return [...prev, ...newJobs]
      })
    }
  }, [jobs, page])

  // Reset pagination when filters change
  useEffect(() => {
    setPage(1)
    setAllJobs([])
  }, [
    filters.search,
    filters.jobType,
    filters.salaryMin,
    filters.salaryMax,
    filters.sortBy,
    filters.locationLat,
    filters.locationLng,
    filters.distance,
  ])

  function handleSelectJob(job) {
    setSelectedJobId(job.id)
    if (showMap) setShowMap(false)
    if (typeof window !== 'undefined' && window.matchMedia?.('(max-width: 1023px)').matches) {
      panelRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'start' })
    }
  }

  async function handleSaveSearch() {
    if (!user) return
    setShowSaveModal(true)
  }

  async function doSaveSearch(name) {
    try {
      const searchQuery = {
        query: filters.search,
        jobType: filters.jobType !== 'all' ? filters.jobType : null,
        salaryMin: filters.salaryMin ? parseInt(filters.salaryMin) : null,
        salaryMax: filters.salaryMax ? parseInt(filters.salaryMax) : null,
        locationCity: filters.location || null,
      }
      await saveSearchMutation.mutateAsync({ userId: user.id, name, searchQuery })
      toast.success('Search saved!')
    } catch (err) {
      console.error('Error saving search:', err)
      toast.error('Failed to save search')
      // Rethrow so SaveSearchModal keeps itself open instead of
      // closing as if the save succeeded.
      throw err
    }
  }

  async function handleRunSavedSearch(search) {
    const query = search.search_query
    setFilters((prev) => ({
      ...prev,
      search: query.query || '',
      jobType: query.jobType || 'all',
      salaryMin: query.salaryMin?.toString() || '',
      salaryMax: query.salaryMax?.toString() || '',
      location: query.locationCity || '',
      locationLat: null,
      locationLng: null,
    }))
  }

  async function handleDeleteSavedSearch(id) {
    try {
      await deleteSearchMutation.mutateAsync(id)
    } catch (err) {
      console.error('Error deleting search:', err)
      toast.error('Failed to delete saved search')
    }
  }

  async function handleLocationSearch() {
    if (!filters.location.trim()) return
    setLocationLoading(true)
    try {
      const result = await geocodingService.geocodeAddress(filters.location)
      if (result) {
        setFilters((prev) => ({
          ...prev,
          locationLat: result.lat,
          locationLng: result.lng,
        }))
      } else {
        toast.error('Location not found. Please try a different address.')
      }
    } catch (err) {
      console.error('Geocoding error:', err)
      toast.error('Error finding location. Please try again.')
    } finally {
      setLocationLoading(false)
    }
  }

  function clearLocation() {
    setFilters((prev) => ({
      ...prev,
      location: '',
      locationLat: null,
      locationLng: null,
    }))
  }

  const salary = selectedJob ? formatSalary(selectedJob) : null
  const locationLabel = selectedJob
    ? [selectedJob.location_address, selectedJob.location_city, selectedJob.location_state]
        .filter(Boolean)
        .join(', ')
    : ''
  const typeLabel = selectedJob
    ? selectedJob.job_type === 'on-site'
      ? 'On Site'
      : selectedJob.job_type
    : ''

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
      <header className="mb-5">
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-secondary-900">
          Find jobs
        </h1>
      </header>

      {/* Search Header */}
      <div className="bg-white rounded-xl border border-secondary-200 p-3 sm:p-4 mb-6">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          {/* Keyword Search */}
          <div className="flex-1 relative min-w-0">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-secondary-400" />
            <input
              type="text"
              placeholder="Search jobs by title or description..."
              aria-label="Search jobs by title or description"
              value={filters.search}
              onChange={(e) => setFilters((prev) => ({ ...prev, search: e.target.value }))}
              className="w-full pl-10 pr-4 py-2.5 border border-secondary-200 rounded-lg focus:ring-primary-500 focus:border-primary-500"
            />
          </div>

          {/* Location Search */}
          <div className="relative flex-1 min-w-0">
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-secondary-400" />
            <input
              type="text"
              placeholder="City, state, or remote"
              aria-label="Job location"
              value={filters.location}
              onChange={(e) => setFilters((prev) => ({ ...prev, location: e.target.value }))}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleLocationSearch()
              }}
              className="w-full pl-10 pr-12 py-2.5 border border-secondary-200 rounded-lg focus:ring-primary-500 focus:border-primary-500"
            />
            <button
              type="button"
              onClick={handleLocationSearch}
              disabled={locationLoading || !filters.location.trim()}
              aria-label="Search by location"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-md bg-primary-600 p-1.5 text-white transition-colors hover:bg-primary-700 disabled:opacity-50"
            >
              {locationLoading ? (
                <Loader className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Search className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg border transition-colors ${
                showFilters
                  ? 'bg-primary-50 border-primary-300 text-primary-700'
                  : 'border-secondary-300 text-secondary-600 hover:bg-secondary-50'
              }`}
            >
              <Filter className="h-5 w-5" />
              Filters
            </button>
            <button
              type="button"
              onClick={() => setShowMap(!showMap)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg border transition-colors ${
                showMap
                  ? 'bg-primary-50 border-primary-300 text-primary-700'
                  : 'border-secondary-300 text-secondary-600 hover:bg-secondary-50'
              }`}
            >
              {showMap ? 'Hide Map' : 'Show Map'}
            </button>
            {isCandidate && user && (
              <button
                type="button"
                onClick={handleSaveSearch}
                className="flex items-center gap-2 px-4 py-2.5 rounded-lg border border-secondary-300 text-secondary-600 hover:bg-secondary-50 transition-colors"
              >
                <Save className="h-5 w-5" />
                Save Search
              </button>
            )}
          </div>
        </div>

        {/* Filters Panel */}
        {showFilters && (
          <JobFiltersPanel
            filters={filters}
            setFilters={setFilters}
            locationLoading={locationLoading}
            onLocationSearch={handleLocationSearch}
            onClearLocation={clearLocation}
          />
        )}
      </div>

      {/* Saved Searches */}
      <SavedSearchList
        searches={savedSearches}
        onRun={handleRunSavedSearch}
        onDelete={handleDeleteSavedSearch}
      />

      {/* Mobile view toggle */}
      {allJobs.length > 0 && (
        <div className="flex lg:hidden w-full mb-4 rounded-lg border border-secondary-200 overflow-hidden">
          <button
            type="button"
            onClick={() => setMobileView('list')}
            className={`flex-1 flex items-center justify-center gap-2 py-2 text-sm font-medium transition-colors ${
              mobileView === 'list'
                ? 'bg-primary-600 text-white'
                : 'bg-white text-secondary-600 hover:bg-secondary-50'
            }`}
          >
            <List className="h-4 w-4" />
            List
          </button>
          <button
            type="button"
            onClick={() => setMobileView('map')}
            className={`flex-1 flex items-center justify-center gap-2 py-2 text-sm font-medium transition-colors ${
              mobileView === 'map'
                ? 'bg-primary-600 text-white'
                : 'bg-white text-secondary-600 hover:bg-secondary-50'
            }`}
          >
            <Map className="h-4 w-4" />
            Map
          </button>
        </div>
      )}

      <div className="flex flex-col gap-6 lg:grid lg:grid-cols-[420px_minmax(0,1fr)] lg:items-start">
        {/* Detail / map panel. Rendered first in the DOM so heading order
            stays h1 -> h2 -> h3; visually it sits second on desktop and
            below the list on mobile via order utilities. */}
        {allJobs.length > 0 && (
          <aside
            ref={panelRef}
            aria-label="Job details"
            className={`order-2 lg:order-2 scroll-mt-24 ${
              showMap ? (mobileView === 'map' ? 'block' : 'hidden lg:block') : 'block'
            }`}
          >
            <h2 className="sr-only">Job details</h2>
            <div className="lg:sticky lg:top-24">
              {showMap ? (
                <div className="overflow-hidden rounded-xl border border-secondary-200">
                  <Suspense
                    fallback={<div className="h-96 bg-secondary-100 rounded-lg animate-pulse" />}
                  >
                    <JobMap jobs={allJobs} />
                  </Suspense>
                </div>
              ) : selectedJob ? (
                <div className="scroll-mt-24 rounded-xl border border-secondary-200 bg-white p-6">
                  <p className="text-sm font-medium text-secondary-500">
                    {selectedJob.company_name}
                  </p>
                  <p className="mt-1 text-2xl font-bold tracking-tight text-secondary-900">
                    {selectedJob.title}
                  </p>

                  <div className="mt-5 space-y-3 text-sm text-secondary-600">
                    {locationLabel && (
                      <p className="flex items-center gap-2.5">
                        <MapPin
                          className="h-4 w-4 shrink-0 text-secondary-400"
                          aria-hidden="true"
                        />
                        {locationLabel}
                      </p>
                    )}
                    {typeLabel && (
                      <p className="flex items-center gap-2.5">
                        <Briefcase
                          className="h-4 w-4 shrink-0 text-secondary-400"
                          aria-hidden="true"
                        />
                        <span className="capitalize">{typeLabel}</span>
                      </p>
                    )}
                    {salary && (
                      <p className="flex items-center gap-2.5 font-medium text-secondary-800">
                        <DollarSign
                          className="h-4 w-4 shrink-0 text-secondary-400"
                          aria-hidden="true"
                        />
                        {salary}
                      </p>
                    )}
                    {selectedJob.application_deadline && (
                      <p className="flex items-center gap-2.5">
                        <Calendar
                          className="h-4 w-4 shrink-0 text-secondary-400"
                          aria-hidden="true"
                        />
                        Due {formatPostedDate(selectedJob.application_deadline)}
                      </p>
                    )}
                    {selectedJob.created_at && (
                      <p className="flex items-center gap-2.5">
                        <Clock className="h-4 w-4 shrink-0 text-secondary-400" aria-hidden="true" />
                        Posted {formatPostedDate(selectedJob.created_at)}
                      </p>
                    )}
                  </div>

                  {selectedJob.description && (
                    <p className="mt-5 whitespace-pre-line leading-relaxed text-secondary-600 line-clamp-6">
                      {selectedJob.description}
                    </p>
                  )}

                  <div className="mt-6 flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
                    <Link
                      to={`/jobs/${selectedJob.id}`}
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-primary-600 px-5 py-3 font-semibold text-white transition-colors hover:bg-primary-700"
                    >
                      View job details
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                    <Link
                      to={`/jobs/${selectedJob.id}`}
                      className="inline-flex flex-1 items-center justify-center rounded-lg border border-secondary-300 px-5 py-3 font-semibold text-secondary-800 transition-colors hover:bg-secondary-50"
                    >
                      Apply now
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-secondary-200 bg-white p-10 text-center">
                  <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-secondary-300 text-secondary-500">
                    <MousePointerClick className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <p className="mt-4 font-semibold text-secondary-900">
                    Select a job to see details
                  </p>
                  <p className="mt-1 text-sm text-secondary-500">
                    Choose a listing to view its description and apply.
                  </p>
                </div>
              )}
            </div>
          </aside>
        )}

        {/* Job List */}
        <div
          className={`order-1 lg:order-1 min-w-0 ${allJobs.length === 0 ? 'lg:col-span-2' : ''} ${
            showMap && mobileView === 'map' ? 'hidden lg:block' : ''
          }`}
        >
          {isLoading && page === 1 ? (
            <JobListSkeleton count={5} />
          ) : allJobs.length === 0 ? (
            <div className="bg-white rounded-xl border border-dashed border-secondary-300 p-12 text-center">
              <Search className="h-12 w-12 text-secondary-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-secondary-900">No jobs found</h3>
              <p className="text-secondary-500 mt-1">Try adjusting your filters or search terms</p>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-sm font-medium text-secondary-600">
                {total} job{total !== 1 ? 's' : ''} found
              </p>
              {allJobs.map((job) => (
                <JobCard
                  key={job.id}
                  job={job}
                  selected={job.id === selectedJobId}
                  onSelect={handleSelectJob}
                />
              ))}

              {/* Load More */}
              {hasMore && (
                <div className="flex justify-center pt-4">
                  <button
                    type="button"
                    onClick={() => setPage((prev) => prev + 1)}
                    disabled={isFetching}
                    className="flex items-center gap-2 px-6 py-3 bg-white border border-secondary-200 rounded-lg text-secondary-700 hover:bg-secondary-50 hover:border-secondary-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isFetching ? (
                      <>
                        <Loader className="h-4 w-4 animate-spin" />
                        Loading...
                      </>
                    ) : (
                      <>
                        <ChevronDown className="h-4 w-4" />
                        Load More ({allJobs.length} of {total})
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <SaveSearchModal
        isOpen={showSaveModal}
        onClose={() => setShowSaveModal(false)}
        onSave={doSaveSearch}
      />
    </div>
  )
}
