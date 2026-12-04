import { Link } from 'react-router-dom'
import { ArrowRight, Briefcase, Globe, MapPin, Search } from 'lucide-react'

export default function Landing() {
  return (
    <div className="min-h-screen bg-secondary-50">
      {/* Hero Section */}
      <div className="relative overflow-hidden bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="relative z-10 pb-8 bg-white sm:pb-16 md:pb-20 lg:max-w-2xl lg:w-full lg:pb-28 xl:pb-32">
            <main className="mt-10 mx-auto max-w-7xl px-4 sm:mt-12 sm:px-6 md:mt-16 lg:mt-20 lg:px-8 xl:mt-28">
              <div className="sm:text-center lg:text-left">
                <h1 className="text-4xl tracking-tight font-extrabold text-secondary-900 sm:text-5xl md:text-6xl">
                  <span className="block xl:inline">Find jobs by</span>{' '}
                  <span className="block text-primary-600 xl:inline">location</span>
                </h1>
                <p className="mt-3 text-base text-secondary-500 sm:mt-5 sm:text-lg sm:max-w-xl sm:mx-auto md:mt-5 md:text-xl lg:mx-0">
                  Discover opportunities near you or explore new cities. Our geographic job board
                  helps you find the perfect job in the perfect place.
                </p>
                <div className="mt-5 sm:mt-8 sm:flex sm:justify-center lg:justify-start">
                  <div className="rounded-md shadow">
                    <Link
                      to="/register"
                      className="w-full flex items-center justify-center px-8 py-3 border border-transparent text-base font-medium rounded-lg text-white bg-primary-600 hover:bg-primary-700 md:py-4 md:text-lg transition-colors"
                    >
                      Get Started <ArrowRight className="ml-2 h-5 w-5" />
                    </Link>
                  </div>
                  <div className="mt-3 sm:mt-0 sm:ml-3">
                    <Link
                      to="/jobs"
                      className="w-full flex items-center justify-center px-8 py-3 border border-secondary-300 text-base font-medium rounded-lg text-primary-700 bg-primary-50 hover:bg-primary-100 md:py-4 md:text-lg transition-colors"
                    >
                      Browse Jobs
                    </Link>
                  </div>
                </div>
              </div>
            </main>
          </div>
        </div>
        <div className="lg:absolute lg:inset-y-0 lg:right-0 lg:w-1/2">
          <div className="h-56 w-full bg-gradient-to-br from-primary-400 to-primary-600 sm:h-72 md:h-96 lg:w-full lg:h-full flex items-center justify-center">
            <div className="text-center p-8">
              <Globe className="h-32 w-32 text-white opacity-80 mx-auto" />
              <p className="mt-4 text-white text-lg font-medium">Jobs across the globe</p>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-12 bg-secondary-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-extrabold text-secondary-900">How GeoJobs Works</h2>
          </div>

          <div className="mt-10">
            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {/* Feature 1 */}
              <div className="bg-white rounded-xl shadow-sm p-6 border border-secondary-100">
                <div className="bg-primary-100 rounded-lg p-3 w-fit">
                  <Search className="h-6 w-6 text-primary-600" />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-secondary-900">
                  Search by Location
                </h3>
                <p className="mt-2 text-secondary-500">
                  Find jobs within your preferred radius or explore opportunities in new cities.
                </p>
              </div>

              {/* Feature 2 */}
              <div className="bg-white rounded-xl shadow-sm p-6 border border-secondary-100">
                <div className="bg-primary-100 rounded-lg p-3 w-fit">
                  <MapPin className="h-6 w-6 text-primary-600" />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-secondary-900">Interactive Map</h3>
                <p className="mt-2 text-secondary-500">
                  Visualize job opportunities on an interactive map. Click markers to see job
                  details.
                </p>
              </div>

              {/* Feature 3 */}
              <div className="bg-white rounded-xl shadow-sm p-6 border border-secondary-100">
                <div className="bg-primary-100 rounded-lg p-3 w-fit">
                  <Briefcase className="h-6 w-6 text-primary-600" />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-secondary-900">Easy Posting</h3>
                <p className="mt-2 text-secondary-500">
                  Employers can quickly post jobs with location data and reach candidates nearby.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="bg-primary-600">
        <div className="max-w-2xl mx-auto text-center py-16 px-4 sm:py-20 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-extrabold text-white sm:text-4xl">
            <span className="block">Ready to find your next job?</span>
          </h2>
          <p className="mt-4 text-lg leading-6 text-primary-100">
            Join thousands of job seekers and employers using GeoJobs to connect.
          </p>
          <Link
            to="/register"
            className="mt-8 w-full inline-flex items-center justify-center px-5 py-3 border border-transparent text-base font-medium rounded-lg text-primary-600 bg-white hover:bg-primary-50 sm:w-auto transition-colors"
          >
            Sign Up Free
          </Link>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-secondary-900 text-secondary-400 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p>&copy; {new Date().getFullYear()} GeoJobs. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}
