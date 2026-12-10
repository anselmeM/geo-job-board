import { Link } from 'react-router-dom'
import { ArrowRight, Building2, Heart, LogIn, Map, MapPin } from 'lucide-react'

const FEATURES = [
  {
    icon: MapPin,
    title: 'Search by location',
    body: 'Filter roles by city and radius, or explore opportunities in a new place.',
    to: '/jobs',
  },
  {
    icon: Map,
    title: 'See jobs on the map',
    body: 'Browse openings geographically instead of scrolling a keyword list.',
    to: '/jobs',
  },
  {
    icon: Heart,
    title: 'Save jobs you like',
    body: 'Bookmark roles and applications, then pick up where you left off.',
    to: '/register',
  },
  {
    icon: Building2,
    title: 'Hire local talent',
    body: 'Post a role with precise location data so nearby candidates find it.',
    to: '/register',
  },
]

const FOOTER_COLUMNS = [
  {
    heading: 'GeoJobs',
    links: [
      { label: 'Browse jobs', to: '/jobs' },
      { label: 'Create account', to: '/register' },
      { label: 'Sign in', to: '/login' },
      { label: 'Privacy Policy', to: '/privacy' },
      { label: 'Terms of Service', to: '/terms' },
    ],
  },
  {
    heading: 'Employers',
    links: [
      { label: 'Post a job', to: '/jobs/new' },
      { label: 'Employer dashboard', to: '/dashboard' },
      { label: 'Company profile', to: '/company' },
    ],
  },
  {
    heading: 'Account',
    links: [
      { label: 'Dashboard', to: '/dashboard' },
      { label: 'Saved jobs', to: '/saved' },
      { label: 'Profile', to: '/profile' },
    ],
  },
]

export default function Landing() {
  return (
    <div className="min-h-screen bg-white text-secondary-900">
      {/* Hero */}
      <section className="border-b border-secondary-200">
        <div className="mx-auto max-w-4xl px-4 py-16 text-center sm:px-6 sm:py-20 lg:px-8">
          <h1 className="text-balance text-4xl font-bold leading-tight tracking-tight text-primary-700 sm:text-5xl lg:text-6xl">
            Find a job that fits where you live
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-secondary-600">
            Search location-based roles, see employers hiring near you, and apply with one free
            account.
          </p>

          <div className="mx-auto mt-10 max-w-md">
            <p className="text-lg font-semibold text-secondary-900">
              One account for job seekers and employers
            </p>
            <p className="mt-2 text-sm leading-relaxed text-secondary-500">
              Save searches, track applications, and post roles in minutes.
            </p>
            <div className="mt-6 flex flex-col gap-3">
              <Link
                to="/register"
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary-600 px-6 py-3.5 text-base font-semibold text-white transition-colors hover:bg-primary-700"
              >
                Create free account
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-secondary-900 bg-white px-6 py-3.5 text-base font-semibold text-secondary-900 transition-colors hover:bg-secondary-100"
              >
                <LogIn className="h-5 w-5" aria-hidden="true" />
                Sign in with email
              </Link>
            </div>
            <Link
              to="/jobs"
              className="mt-5 inline-block font-medium text-primary-700 hover:underline"
            >
              Sign in to search jobs
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-balance text-3xl font-bold tracking-tight text-secondary-900">
            Everything you need to get hired
          </h2>
          <p className="mt-3 leading-relaxed text-secondary-600">
            Location-first search, saved jobs, and employer profiles — so you can choose where your
            next role takes you.
          </p>
        </div>
        <div className="mt-12 grid grid-cols-2 gap-10 lg:grid-cols-4">
          {FEATURES.map((feature) => {
            const Icon = feature.icon
            return (
              <Link key={feature.title} to={feature.to} className="group text-center">
                <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-secondary-300 bg-white text-secondary-800 transition-colors group-hover:border-primary-600 group-hover:text-primary-700">
                  <Icon className="h-7 w-7" strokeWidth={1.5} aria-hidden="true" />
                </span>
                <span className="mt-4 block font-semibold text-secondary-900 group-hover:text-primary-700">
                  {feature.title}
                </span>
                <span className="mt-2 block text-sm leading-relaxed text-secondary-500">
                  {feature.body}
                </span>
              </Link>
            )
          })}
        </div>
      </section>

      {/* Start searching */}
      <section className="border-y border-secondary-200 bg-secondary-100">
        <div className="mx-auto max-w-3xl px-4 py-14 text-center sm:px-6">
          <h2 className="text-balance text-3xl font-bold tracking-tight text-secondary-900">
            Start your search
          </h2>
          <p className="mt-3 text-lg text-secondary-600">
            See what GIS, surveying, and geospatial roles are open near you today.
          </p>
          <Link
            to="/jobs"
            className="mt-7 inline-flex items-center justify-center gap-2 rounded-lg bg-primary-600 px-7 py-3.5 text-base font-semibold text-white transition-colors hover:bg-primary-700"
          >
            See open roles
            <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-12 lg:px-8">
          <div className="md:col-span-5">
            <Link to="/" className="inline-flex items-center gap-2">
              <MapPin className="h-5 w-5 text-primary-600" aria-hidden="true" />
              <span className="text-xl font-bold tracking-tight text-primary-700">GeoJobs</span>
            </Link>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-secondary-500">
              Location-first job search for GIS, surveying, and geospatial roles.
            </p>
          </div>
          {FOOTER_COLUMNS.map((column) => (
            <nav
              key={column.heading}
              aria-label={column.heading}
              className="md:col-span-2 lg:col-span-2"
            >
              <h3 className="text-sm font-semibold text-secondary-900">{column.heading}</h3>
              <ul className="mt-3 space-y-2">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.to}
                      className="text-sm text-secondary-600 transition-colors hover:text-primary-700"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="border-t border-secondary-200">
          <div className="mx-auto max-w-7xl px-4 py-5 text-center text-xs text-secondary-500 sm:px-6 lg:px-8">
            <p>Browse by: Jobs, Locations</p>
            <p className="mt-2">&copy; {new Date().getFullYear()} GeoJobs. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
