import { useState, useEffect, lazy, Suspense } from 'react'
import { Search, Filter, Save, Loader, MapPin, Navigation, ChevronDown, Map, List } from 'lucide-react'
import { useJobs } from '../hooks/useJobs'
import { geocodingService } from '../services/geocodingService'
import searchService from '../services/searchService'
import { useAuth } from '../contexts/AuthContext'
import { useToast } from '../contexts/ToastContext'
import SavedSearchList from '../components/SavedSearchList'
import SaveSearchModal from '../components/SaveSearchModal'
import { JobListSkeleton } from '../components/Skeletons'
import JobCard from '../components/JobCard'
import usePageMeta from '../hooks/usePageMeta'

const JobMap = lazy(() => import('../components/JobMap'))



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
  const [savedSearches, setSavedSearches] = useState([])
  const [showSaveModal, setShowSaveModal] = useState(false)

  const { data, isLoading, isFetching } = useJobs(filters, page)
  const jobs = data?.jobs || []
  const total = data?.total || 0
  const hasMore = allJobs.length < total

  // Accumulate jobs across pages
  useEffect(() => {
    if (page === 1) {
      setAllJobs(jobs)
    } else if (jobs.length > 0) {
      setAllJobs(prev => {
        const existingIds = new Set(prev.map(j => j.id))
        const newJobs = jobs.filter(j => !existingIds.has(j.id))
        return [...prev, ...newJobs]
      })
    }
  }, [jobs, page])

  // Reset pagination when filters change
  useEffect(() => {
    setPage(1)
    setAllJobs([])
  }, [filters.search, filters.jobType, filters.salaryMin, filters.salaryMax, filters.sortBy, filters.locationLat, filters.locationLng, filters.distance])

  useEffect(() => {
    if (isCandidate && user) loadSavedSearches()
  }, [user])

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
      await searchService.saveSearch(user.id, name, searchQuery)
      await loadSavedSearches()
      toast.success('Search saved!')
    } catch (err) {
      console.error('Error saving search:', err)
      toast.error('Failed to save search')
    }
  }

  async function loadSavedSearches() {
    try {
      const searches = await searchService.getSavedSearches(user.id)
      setSavedSearches(searches)
    } catch (err) {
      console.error('Error loading saved searches:', err)
    }
  }

  async function handleRunSavedSearch(search) {
    const query = search.search_query
    setFilters(prev => ({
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
      await searchService.deleteSavedSearch(id)
      setSavedSearches(prev => prev.filter(s => s.id !== id))
    } catch (err) {
      console.error('Error deleting search:', err)
    }
  }

  async function handleLocationSearch() {
    if (!filters.location.trim()) return
    setLocationLoading(true)
    try {
      const result = await geocodingService.geocodeAddress(filters.location)
      if (result) {
        setFilters(prev => ({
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
    setFilters(prev => ({
      ...prev,
      location: '',
      locationLat: null,
      locationLng: null,
    }))
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
      {/* Search Header */}
      <div className="bg-white rounded-xl shadow-sm p-4 border border-secondary-100 mb-6">
        <div className="flex flex-col sm:flex-row gap-4">
          {/* Search Input */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-secondary-400" />
            <input
              type="text"
              placeholder="Search jobs by title or description..."
              value={filters.search}
              onChange={e => setFilters(prev => ({ ...prev, search: e.target.value }))}
              className="w-full pl-10 pr-4 py-3 border border-secondary-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
            />
          </div>
          
          <div className="flex gap-2">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-2 px-4 py-3 rounded-lg border transition-colors ${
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
              className={`flex items-center gap-2 px-4 py-3 rounded-lg border transition-colors ${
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
                className="flex items-center gap-2 px-4 py-3 rounded-lg border border-secondary-300 text-secondary-600 hover:bg-secondary-50 transition-colors"
              >
                <Save className="h-5 w-5" />
                Save Search
              </button>
            )}
          </div>
        </div>

        {/* Filters Panel */}
        {showFilters && (
          <div className="mt-4 pt-4 border-t border-secondary-200">
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">Job Type</label>
                <select
                  value={filters.jobType}
                  onChange={e => setFilters(prev => ({ ...prev, jobType: e.target.value }))}
                  className="w-full px-3 py-2 border border-secondary-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                >
                  <option value="all">All Types</option>
                  <option value="remote">Remote</option>
                  <option value="hybrid">Hybrid</option>
                  <option value="on-site">On Site</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">Min Salary</label>
                <input
                  type="number"
                  placeholder="50000"
                  value={filters.salaryMin}
                  onChange={e => setFilters(prev => ({ ...prev, salaryMin: e.target.value }))}
                  className="w-full px-3 py-2 border border-secondary-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">Max Salary</label>
                <input
                  type="number"
                  placeholder="150000"
                  value={filters.salaryMax}
                  onChange={e => setFilters(prev => ({ ...prev, salaryMax: e.target.value }))}
                  className="w-full px-3 py-2 border border-secondary-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">Sort By</label>
                <select
                  value={filters.sortBy}
                  onChange={e => setFilters(prev => ({ ...prev, sortBy: e.target.value }))}
                  className="w-full px-3 py-2 border border-secondary-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                >
                  <option value="created_at">Newest First</option>
                  <option value="created_at_old">Oldest First</option>
                  <option value="salary_high">Highest Salary</option>
                  <option value="salary_low">Lowest Salary</option>
                </select>
              </div>
            </div>

            {/* Location Filter */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4 pt-4 border-t border-secondary-200">
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">Location</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="City or address"
                    value={filters.location}
                    onChange={e => setFilters(prev => ({ ...prev, location: e.target.value }))}
                    className="flex-1 px-3 py-2 border border-secondary-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                  />
                  <button
                    onClick={handleLocationSearch}
                    disabled={locationLoading || !filters.location.trim()}
                    className="px-3 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 transition-colors"
                  >
                    {locationLoading ? (
                      <Loader className="h-5 w-5 animate-spin" />
                    ) : (
                      <Navigation className="h-5 w-5" />
                    )}
                  </button>
                  {filters.locationLat && (
                    <button
                      onClick={clearLocation}
                      className="px-3 py-2 text-secondary-500 hover:text-secondary-700"
                    >
                      ×
                    </button>
                  )}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">Distance (miles)</label>
                <select
                  value={filters.distance}
                  onChange={e => setFilters(prev => ({ ...prev, distance: parseInt(e.target.value) }))}
                  className="w-full px-3 py-2 border border-secondary-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                  disabled={!filters.locationLat}
                >
                  <option value="10">Within 10 miles</option>
                  <option value="25">Within 25 miles</option>
                  <option value="50">Within 50 miles</option>
                  <option value="100">Within 100 miles</option>
                  <option value="250">Within 250 miles</option>
                </select>
              </div>
              {filters.locationLat && (
                <div className="flex items-end text-sm text-green-600 pb-2">
                  <MapPin className="h-4 w-4 mr-1" />
                  {filters.location} - {filters.distance}mi radius
                </div>
              )}
            </div>
          </div>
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
          <div className="flex lg:hidden w-full mb-4 rounded-lg border border-secondary-200 overflow-hidden">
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
        <div className={`${showMap ? 'flex-1' : 'max-w-4xl mx-auto'} ${mobileView === 'map' ? 'hidden lg:block' : ''}`}>
          {isLoading && page === 1 ? (
            <JobListSkeleton count={5} />
          ) : allJobs.length === 0 ? (
            <div className="bg-white rounded-xl shadow-sm p-12 border border-secondary-100 text-center">
              <Search className="h-12 w-12 text-secondary-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-secondary-900">No jobs found</h3>
              <p className="text-secondary-500 mt-1">Try adjusting your filters or search terms</p>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-secondary-500">{total} job{total !== 1 ? 's' : ''} found</p>
              {allJobs.map(job => (
                <JobCard key={job.id} job={job} />
              ))}

              {/* Load More */}
              {hasMore && (
                <div className="flex justify-center pt-4">
                  <button
                    onClick={() => setPage(prev => prev + 1)}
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

        {/* Map */}
        {showMap && allJobs.length > 0 && (
          <div className={`w-96 hidden lg:block ${mobileView === 'map' ? '!block w-full lg:w-96' : ''}`}>
            <div className="sticky top-6">
              <Suspense fallback={<div className="h-96 bg-secondary-100 rounded-lg animate-pulse" />}>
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
