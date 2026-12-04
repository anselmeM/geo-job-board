import { useState, useEffect, lazy, Suspense } from 'react'
import { Search, Filter, Save, Loader, ChevronDown, Map, List } from 'lucide-react'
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

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
      <header className="mb-6">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-primary-700">Directory</p>
        <h1 className="mt-2 text-4xl sm:text-5xl text-secondary-900">Find jobs</h1>
      </header>

      {/* Search Header */}
      <div className="bg-white rounded-2xl border border-secondary-200 p-3 sm:p-4 mb-6">
        <div className="flex flex-col sm:flex-row gap-4">
          {/* Search Input */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-secondary-400" />
            <input
              type="text"
              placeholder="Search jobs by title or description..."
              aria-label="Search jobs by title or description"
              value={filters.search}
              onChange={(e) => setFilters((prev) => ({ ...prev, search: e.target.value }))}
              className="w-full pl-10 pr-4 py-3 border border-secondary-200 rounded-full focus:ring-primary-500 focus:border-primary-500"
            />
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-2 px-4 py-3 rounded-full border transition-colors ${
                showFilters
                  ? 'bg-primary-50 border-primary-300 text-primary-700'
                  : 'border-secondary-300 text-secondary-600 hover:bg-secondary-50'
              }`}
            >
              <Filter className="h-5 w-5" />
              Filters
            </button>
            <button
              onClick={() => setShowMap(!showMap)}
              className={`flex items-center gap-2 px-4 py-3 rounded-full border transition-colors ${
                showMap
                  ? 'bg-primary-50 border-primary-300 text-primary-700'
                  : 'border-secondary-300 text-secondary-600 hover:bg-secondary-50'
              }`}
            >
              {showMap ? 'Hide Map' : 'Show Map'}
            </button>
            {isCandidate && user && (
              <button
                onClick={handleSaveSearch}
                className="flex items-center gap-2 px-4 py-3 rounded-full border border-secondary-300 text-secondary-600 hover:bg-secondary-50 transition-colors"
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

      <div className="flex gap-6">
        {/* Mobile view toggle */}
        {allJobs.length > 0 && (
          <div className="flex lg:hidden w-full mb-4 rounded-full border border-secondary-200 overflow-hidden">
            <button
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

        {/* Job List */}
        <div
          className={`${showMap ? 'flex-1' : 'max-w-4xl mx-auto'} ${mobileView === 'map' ? 'hidden lg:block' : ''}`}
        >
          {isLoading && page === 1 ? (
            <JobListSkeleton count={5} />
          ) : allJobs.length === 0 ? (
            <div className="bg-white rounded-2xl border border-dashed border-secondary-300 p-12 text-center">
              <Search className="h-12 w-12 text-secondary-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-secondary-900">No jobs found</h3>
              <p className="text-secondary-500 mt-1">Try adjusting your filters or search terms</p>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="font-mono text-xs uppercase tracking-wider text-secondary-500">
                {total} job{total !== 1 ? 's' : ''} found
              </p>
              {allJobs.map((job) => (
                <JobCard key={job.id} job={job} />
              ))}

              {/* Load More */}
              {hasMore && (
                <div className="flex justify-center pt-4">
                  <button
                    onClick={() => setPage((prev) => prev + 1)}
                    disabled={isFetching}
                    className="flex items-center gap-2 px-6 py-3 bg-white border border-secondary-200 rounded-full text-secondary-700 hover:bg-secondary-50 hover:border-secondary-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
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

        {/* Map */}
        {showMap && allJobs.length > 0 && (
          <div
            className={`w-96 hidden lg:block ${mobileView === 'map' ? '!block w-full lg:w-96' : ''}`}
          >
            <div className="sticky top-6">
              <Suspense
                fallback={<div className="h-96 bg-secondary-100 rounded-lg animate-pulse" />}
              >
                <JobMap jobs={allJobs} />
              </Suspense>
            </div>
          </div>
        )}
      </div>

      <SaveSearchModal
        isOpen={showSaveModal}
        onClose={() => setShowSaveModal(false)}
        onSave={doSaveSearch}
      />
    </div>
  )
}
