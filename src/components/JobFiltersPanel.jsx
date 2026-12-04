import { Loader, MapPin, Navigation } from 'lucide-react'

/**
 * Expandable filter panel shown under the JobSearch search bar.
 * Controlled entirely by the parent: `filters`/`setFilters` plus the
 * location-geocoding handlers.
 */
export default function JobFiltersPanel({
  filters,
  setFilters,
  locationLoading,
  onLocationSearch,
  onClearLocation,
}) {
  return (
    <div className="mt-4 pt-4 border-t border-secondary-200">
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div>
          <label
            htmlFor="filter-job-type"
            className="block text-sm font-medium text-secondary-700 mb-1"
          >
            Job Type
          </label>
          <select
            id="filter-job-type"
            value={filters.jobType}
            onChange={(e) => setFilters((prev) => ({ ...prev, jobType: e.target.value }))}
            className="w-full px-3 py-2 border border-secondary-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
          >
            <option value="all">All Types</option>
            <option value="remote">Remote</option>
            <option value="hybrid">Hybrid</option>
            <option value="on-site">On Site</option>
          </select>
        </div>
        <div>
          <label
            htmlFor="filter-salary-min"
            className="block text-sm font-medium text-secondary-700 mb-1"
          >
            Min Salary
          </label>
          <input
            id="filter-salary-min"
            type="number"
            placeholder="50000"
            value={filters.salaryMin}
            onChange={(e) => setFilters((prev) => ({ ...prev, salaryMin: e.target.value }))}
            className="w-full px-3 py-2 border border-secondary-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
          />
        </div>
        <div>
          <label
            htmlFor="filter-salary-max"
            className="block text-sm font-medium text-secondary-700 mb-1"
          >
            Max Salary
          </label>
          <input
            id="filter-salary-max"
            type="number"
            placeholder="150000"
            value={filters.salaryMax}
            onChange={(e) => setFilters((prev) => ({ ...prev, salaryMax: e.target.value }))}
            className="w-full px-3 py-2 border border-secondary-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
          />
        </div>
        <div>
          <label
            htmlFor="filter-sort-by"
            className="block text-sm font-medium text-secondary-700 mb-1"
          >
            Sort By
          </label>
          <select
            id="filter-sort-by"
            value={filters.sortBy}
            onChange={(e) => setFilters((prev) => ({ ...prev, sortBy: e.target.value }))}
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
          <label
            htmlFor="filter-location"
            className="block text-sm font-medium text-secondary-700 mb-1"
          >
            Location
          </label>
          <div className="flex gap-2">
            <input
              id="filter-location"
              type="text"
              placeholder="City or address"
              value={filters.location}
              onChange={(e) => setFilters((prev) => ({ ...prev, location: e.target.value }))}
              className="flex-1 px-3 py-2 border border-secondary-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
            />
            <button
              type="button"
              onClick={onLocationSearch}
              disabled={locationLoading || !filters.location.trim()}
              aria-label="Search for this location"
              className="px-3 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 transition-colors"
            >
              {locationLoading ? (
                <Loader className="h-5 w-5 animate-spin" aria-hidden="true" />
              ) : (
                <Navigation className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
            {filters.locationLat && (
              <button
                type="button"
                onClick={onClearLocation}
                aria-label="Clear location filter"
                className="px-3 py-2 text-secondary-500 hover:text-secondary-700"
              >
                ×
              </button>
            )}
          </div>
        </div>
        <div>
          <label
            htmlFor="filter-distance"
            className="block text-sm font-medium text-secondary-700 mb-1"
          >
            Distance (miles)
          </label>
          <select
            id="filter-distance"
            value={filters.distance}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, distance: parseInt(e.target.value) }))
            }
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
  )
}
