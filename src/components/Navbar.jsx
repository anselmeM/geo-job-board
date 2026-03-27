import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { MapPin, LogOut, User, Briefcase, Search, Heart, Settings, Building2 } from 'lucide-react'

export default function Navbar() {
  const { user, profile, signOut, isEmployer, isCandidate } = useAuth()
  const navigate = useNavigate()

  async function handleSignOut() {
    await signOut()
    navigate('/')
  }

  return (
    <nav className="bg-white border-b border-secondary-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center gap-2">
              <div className="bg-primary-600 p-2 rounded-lg">
                <MapPin className="h-6 w-6 text-white" />
              </div>
              <span className="text-xl font-bold text-secondary-900">GeoJobs</span>
            </Link>
          </div>

          {/* Navigation */}
          <div className="flex items-center gap-4">
            {user ? (
              <>
                {/* Common links */}
                {isCandidate && (
                  <>
                    <Link
                      to="/jobs"
                      className="flex items-center gap-2 text-secondary-600 hover:text-secondary-900 px-3 py-2 rounded-lg hover:bg-secondary-50 transition-colors"
                    >
                      <Search className="h-5 w-5" />
                      <span>Find Jobs</span>
                    </Link>
                    <Link
                      to="/saved"
                      className="flex items-center gap-2 text-secondary-600 hover:text-secondary-900 px-3 py-2 rounded-lg hover:bg-secondary-50 transition-colors"
                    >
                      <Heart className="h-5 w-5" />
                      <span>Saved</span>
                    </Link>
                  </>
                )}

                {/* Employer links */}
                {isEmployer && (
                  <>
                    <Link
                      to="/dashboard"
                      className="flex items-center gap-2 text-secondary-600 hover:text-secondary-900 px-3 py-2 rounded-lg hover:bg-secondary-50 transition-colors"
                    >
                      <Briefcase className="h-5 w-5" />
                      <span>My Jobs</span>
                    </Link>
                    <Link
                      to="/company"
                      className="flex items-center gap-2 text-secondary-600 hover:text-secondary-900 px-3 py-2 rounded-lg hover:bg-secondary-50 transition-colors"
                    >
                      <Building2 className="h-5 w-5" />
                      <span>Company</span>
                    </Link>
                  </>
                )}

                {/* Candidate links */}
                {isCandidate && (
                  <Link
                    to="/dashboard"
                    className="flex items-center gap-2 text-secondary-600 hover:text-secondary-900 px-3 py-2 rounded-lg hover:bg-secondary-50 transition-colors"
                  >
                    <User className="h-5 w-5" />
                    <span>Dashboard</span>
                  </Link>
                )}

                {/* User menu */}
                <div className="flex items-center gap-3 ml-4 pl-4 border-l border-secondary-200">
                  <Link
                    to="/profile"
                    className="flex items-center gap-2 text-secondary-600 hover:text-secondary-900 px-2 py-1 rounded-lg hover:bg-secondary-50"
                  >
                    <Settings className="h-4 w-4" />
                  </Link>
                  <div className="text-sm">
                    <p className="font-medium text-secondary-900">{profile?.full_name || 'User'}</p>
                    <p className="text-secondary-500 capitalize">{profile?.role}</p>
                  </div>
                  <button
                    onClick={handleSignOut}
                    className="flex items-center gap-2 text-secondary-600 hover:text-red-600 px-3 py-2 rounded-lg hover:bg-red-50 transition-colors"
                  >
                    <LogOut className="h-5 w-5" />
                  </button>
                </div>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-secondary-600 hover:text-secondary-900 px-3 py-2 font-medium transition-colors"
                >
                  Sign in
                </Link>
                <Link
                  to="/register"
                  className="bg-primary-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-primary-700 transition-colors"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}
