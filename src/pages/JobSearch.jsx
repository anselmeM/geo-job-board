import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { jobService, geocodingService } from '../services/jobService'
import searchService from '../services/searchService'
import { useAuth } from '../contexts/AuthContext'
import { MapPin, DollarSign, Calendar, Search, Filter, Loader, Home, Navigation, Save } from 'lucide-react'
import JobMap from '../components/JobMap'
import SavedSearchList from '../components/SavedSearchList'

export default function JobSearch() {
  const { user, isCandidate } = useAuth()
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [showFilters, setShowFilters] = useState(false)
  const [showMap, setShowMap] = useState(true)
  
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

  useEffect(() => {
    loadJobs()
    loadSavedSearches()
  }, [filters])

  async function loadSavedSearches() {
    if (!user || !isCandidate) return
    try {
      const searches = await searchService.getSavedSearches(user.id)
      setSavedSearches(searches)
    } catch (err) {
      console.log('No saved searches')
    }
  }

  async function handleSaveSearch() {
    if (!user) return
    const name = prompt('Enter a name for this search:')
    if (!name) return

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
    } catch (err) {
      console.error('Error saving search:', err)
      alert('Failed to save search')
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
      setSavedSearches(savedSearches.filter(s => s.id !== id))
    } catch (err) {
      console.error('Error deleting search:', err)
    }
  }

  useEffect(() => {
    loadJobs()
  }, [filters])

  async function loadJobs() {
    setLoading(true)
    try {
      const data = await jobService.getJobs({
        search: filters.search,
        jobType: filters.jobType,
        salaryMin: filters.salaryMin ? parseInt(filters.salaryMin) : null,
        salaryMax: filters.salaryMax ? parseInt(filters.salaryMax) : null,
        sortBy: filters.sortBy,
        sortOrder: filters.sortOrder,
        locationLat: filters.locationLat,
        locationLng: filters.locationLng,
        distance: filters.distance,
      })
      setJobs(data)
    } catch (error) {
      console.error('Error loading jobs:', error)
    } finally {
      setLoading(false)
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
        alert('Location not found. Please try a different address.')
      }
    } catch (err) {
      console.error('Geocoding error:', err)
      alert('Error finding location. Please try again.')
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

  function formatSalary(job) {
    if (!job.salary_min && !job.salary_max) return null
    const currency = job.salary_currency || 'USD'
    if (job.salary_min && job.salary_max) {
      return `${currency} ${job.salary_min.toLocaleString()} - ${job.salary_max.toLocaleString()}`
    }
    if (job.salary_min) return `From ${currency} ${job.salary_min.toLocaleString()}`
    return `Up to ${currency} ${job.salary_max.toLocaleString()}`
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

      <div className="flex gap-6">
        {/* Job List */}
        <div className={`${showMap ? 'flex-1' : 'max-w-4xl mx-auto'}`}>
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <Loader className="h-8 w-8 animate-spin text-primary-600" />
            </div>
          ) : jobs.length === 0 ? (
            <div className="bg-white rounded-xl shadow-sm p-12 border border-secondary-100 text-center">
              <Search className="h-12 w-12 text-secondary-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-secondary-900">No jobs found</h3>
              <p className="text-secondary-500 mt-1">Try adjusting your filters or search terms</p>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-secondary-500">{jobs.length} job{jobs.length !== 1 ? 's' : ''} found</p>
              {jobs.map(job => (
                <Link
                  key={job.id}
                  to={`/jobs/${job.id}`}
                  className="block bg-white rounded-xl shadow-sm p-5 border border-secondary-100 hover:shadow-md transition-shadow"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-lg font-semibold text-secondary-900">{job.title}</h3>
                      <p className="text-secondary-600">{job.company_name}</p>
                    </div>
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      job.job_type === 'remote' 
                        ? 'bg-green-100 text-green-700' 
                        : job.job_type === 'hybrid'
                        ? 'bg-amber-100 text-amber-700'
                        : 'bg-blue-100 text-blue-700'
                    }`}>
                      {job.job_type === 'on-site' ? 'On Site' : job.job_type}
                    </span>
                  </div>
                  
                  <div className="flex flex-wrap gap-3 mt-3 text-sm text-secondary-500">
                    {job.location_city && (
                      <span className="flex items-center gap-1">
                        <MapPin className="h-4 w-4" />
                        {job.location_city}{job.location_state && `, ${job.location_state}`}
                      </span>
                    )}
                    {job.job_type === 'remote' && (
                      <span className="flex items-center gap-1">
                        <Home className="h-4 w-4" />
                        Remote
                      </span>
                    )}
                    {formatSalary(job) && (
                      <span className="flex items-center gap-1">
                        <DollarSign className="h-4 w-4" />
                        {formatSalary(job)}
                      </span>
                    )}
                    {job.application_deadline && (
                      <span className="flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        Due {new Date(job.application_deadline).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Map */}
        {showMap && jobs.length > 0 && (
          <div className="w-96 hidden lg:block">
            <div className="sticky top-6">
              <JobMap jobs={jobs} />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
