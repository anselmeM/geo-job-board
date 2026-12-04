import { Link } from 'react-router-dom'
import { ArrowRight, Globe } from 'lucide-react'

const FEATURES = [
  {
    number: '01',
    title: 'Search by Location',
    body: 'Find jobs within your preferred radius or explore opportunities in new cities.',
  },
  {
    number: '02',
    title: 'Interactive Map',
    body: 'Visualize job opportunities on an interactive map. Click markers to see job details.',
  },
  {
    number: '03',
    title: 'Easy Posting',
    body: 'Employers can quickly post jobs with location data and reach candidates nearby.',
  },
]

export default function Landing() {
  return (
    <div className="min-h-screen bg-secondary-50">
      {/* Hero */}
      <section className="border-b border-secondary-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 grid gap-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-primary-700">
              Geographic job board
            </p>
            <h1 className="mt-6 text-5xl sm:text-6xl lg:text-7xl leading-[1.02] text-secondary-900">
              <span className="block">Find jobs by</span>
              <span className="block italic text-primary-600">location</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg text-secondary-600">
              Discover opportunities near you or explore new cities. GeoJobs helps you find the
              right job in the right place.
            </p>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <Link
                to="/register"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-primary-600 px-7 py-3.5 text-base font-medium text-white hover:bg-primary-700 transition-colors"
              >
                Get Started <ArrowRight className="h-5 w-5" />
              </Link>
              <Link
                to="/jobs"
                className="inline-flex items-center justify-center rounded-full border border-secondary-300 px-7 py-3.5 text-base font-medium text-secondary-800 hover:border-secondary-500 transition-colors"
              >
                Browse Jobs
              </Link>
            </div>
          </div>

          {/* Atlas panel */}
          <div className="lg:col-span-5">
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-secondary-200 bg-white">
              <div
                aria-hidden="true"
                className="absolute inset-0 opacity-[0.12]"
                style={{
                  backgroundImage:
                    'linear-gradient(var(--color-secondary-900) 1px, transparent 1px), linear-gradient(90deg, var(--color-secondary-900) 1px, transparent 1px)',
                  backgroundSize: '32px 32px',
                }}
              />
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-8">
                <div className="rounded-full bg-primary-50 p-5">
                  <Globe className="h-14 w-14 text-primary-600" />
                </div>
                <p className="mt-6 font-display text-2xl text-secondary-900">
                  Jobs across the globe
                </p>
              </div>
              <p className="absolute bottom-4 left-4 font-mono text-[11px] text-secondary-500">
                LAT 40.7128 · LNG -74.0060
              </p>
              <p className="absolute top-4 right-4 font-mono text-[11px] text-secondary-500">
                FIG. 01
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <h2 className="text-4xl sm:text-5xl text-secondary-900">How GeoJobs Works</h2>
        <div className="mt-12 grid gap-10 md:grid-cols-3">
          {FEATURES.map((feature) => (
            <div key={feature.number} className="border-t border-secondary-500 pt-6">
              <p className="font-mono text-xs text-primary-700">{feature.number}</p>
              <h3 className="mt-4 text-xl font-semibold text-secondary-900">{feature.title}</h3>
              <p className="mt-3 text-secondary-600 leading-relaxed">{feature.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-secondary-900">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-20 text-center">
          <h2 className="text-4xl sm:text-5xl text-secondary-50">Ready to find your next job?</h2>
          <p className="mt-4 text-lg text-secondary-300">
            Join job seekers and employers using GeoJobs to connect.
          </p>
          <Link
            to="/register"
            className="mt-8 inline-flex items-center justify-center rounded-full bg-primary-500 px-7 py-3.5 text-base font-medium text-white hover:bg-primary-600 transition-colors"
          >
            Sign Up Free
          </Link>
        </div>
      </section>

      <footer className="bg-secondary-900 border-t border-secondary-800 text-secondary-400 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center font-mono text-xs">
          <p>&copy; {new Date().getFullYear()} GeoJobs. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}
