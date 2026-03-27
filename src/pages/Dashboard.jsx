import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { Briefcase, Search, User } from 'lucide-react'

export default function Dashboard() {
  const { profile, isEmployer, isCandidate } = useAuth()
  const navigate = useNavigate()

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="text-2xl font-bold text-secondary-900">
        Welcome{profile?.full_name ? `, ${profile.full_name}` : ''}!
      </h1>
      <p className="mt-1 text-secondary-500 capitalize">
        You're signed in as a {profile?.role}
      </p>

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {isCandidate && (
          <>
            <button
              onClick={() => navigate('/jobs')}
              className="bg-white rounded-xl shadow-sm p-6 border border-secondary-100 hover:shadow-md transition-shadow text-left"
            >
              <div className="bg-primary-100 rounded-lg p-3 w-fit">
                <Search className="h-6 w-6 text-primary-600" />
              </div>
              <h3 className="mt-4 text-lg font-semibold text-secondary-900">Find Jobs</h3>
              <p className="mt-2 text-secondary-500">
                Search and filter jobs by location, salary, and more.
              </p>
            </button>

            <button
              onClick={() => navigate('/saved')}
              className="bg-white rounded-xl shadow-sm p-6 border border-secondary-100 hover:shadow-md transition-shadow text-left"
            >
              <div className="bg-amber-100 rounded-lg p-3 w-fit">
                <Briefcase className="h-6 w-6 text-amber-600" />
              </div>
              <h3 className="mt-4 text-lg font-semibold text-secondary-900">Saved Jobs</h3>
              <p className="mt-2 text-secondary-500">
                View your saved job listings.
              </p>
            </button>

            <button
              onClick={() => navigate('/saved')}
              className="bg-white rounded-xl shadow-sm p-6 border border-secondary-100 hover:shadow-md transition-shadow text-left"
            >
              <div className="bg-green-100 rounded-lg p-3 w-fit">
                <User className="h-6 w-6 text-green-600" />
              </div>
              <h3 className="mt-4 text-lg font-semibold text-secondary-900">My Applications</h3>
              <p className="mt-2 text-secondary-500">
                Track your job applications.
              </p>
            </button>
          </>
        )}

        {isEmployer && (
          <>
            <button
              onClick={() => navigate('/jobs/new')}
              className="bg-white rounded-xl shadow-sm p-6 border border-secondary-100 hover:shadow-md transition-shadow text-left"
            >
              <div className="bg-primary-100 rounded-lg p-3 w-fit">
                <Briefcase className="h-6 w-6 text-primary-600" />
              </div>
              <h3 className="mt-4 text-lg font-semibold text-secondary-900">Post a Job</h3>
              <p className="mt-2 text-secondary-500">
                Create a new job listing with location data.
              </p>
            </button>

            <button
              onClick={() => navigate('/employer/jobs')}
              className="bg-white rounded-xl shadow-sm p-6 border border-secondary-100 hover:shadow-md transition-shadow text-left"
            >
              <div className="bg-amber-100 rounded-lg p-3 w-fit">
                <Search className="h-6 w-6 text-amber-600" />
              </div>
              <h3 className="mt-4 text-lg font-semibold text-secondary-900">My Job Listings</h3>
              <p className="mt-2 text-secondary-500">
                View and manage your posted jobs.
              </p>
            </button>
          </>
        )}

        {!isEmployer && !isCandidate && (
          <div className="bg-white rounded-xl shadow-sm p-6 border border-secondary-100 sm:col-span-2 lg:col-span-3">
            <h3 className="text-lg font-semibold text-secondary-900">Complete Your Profile</h3>
            <p className="mt-2 text-secondary-500">
              Your account is set up. Start exploring jobs or post a position.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
