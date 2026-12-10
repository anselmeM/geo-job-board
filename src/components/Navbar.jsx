import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { useToast } from '../contexts/ToastContext'
import {
  MapPin,
  LogOut,
  LogIn,
  User,
  Briefcase,
  Search,
  Heart,
  Settings,
  Building2,
  Menu,
  X,
  Moon,
  Sun,
} from 'lucide-react'
import useDarkMode from '../hooks/useDarkMode'

export default function Navbar() {
  const { user, profile, signOut, isEmployer, isCandidate } = useAuth()
  const navigate = useNavigate()
  const { toast } = useToast()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [dark, setDark] = useDarkMode()
  const { pathname } = useLocation()

  function navLinkClass(to, activePaths = [to]) {
    const active = activePaths.some(
      (p) =>
        pathname === p ||
        (p === '/jobs' && pathname.startsWith('/jobs/') && !pathname.startsWith('/jobs/new')),
    )
    return `flex items-center gap-2 px-3 py-2 rounded-lg transition-colors ${
      active
        ? 'font-semibold text-primary-700 underline decoration-primary-600 decoration-2 underline-offset-[6px]'
        : 'font-medium text-secondary-700 hover:text-secondary-900'
    }`
  }

  async function handleSignOut() {
    try {
      await signOut()
    } catch (err) {
      console.error('Error signing out:', err)
      toast.error('Failed to sign out. Please try again.')
      return
    }
    setMobileOpen(false)
    navigate('/')
  }

  const pageLinks = user ? (
    <>
      {isCandidate && (
        <>
          <Link to="/jobs" onClick={() => setMobileOpen(false)} className={navLinkClass('/jobs')}>
            <Search className="h-5 w-5" />
            <span>Find Jobs</span>
          </Link>
          <Link to="/saved" onClick={() => setMobileOpen(false)} className={navLinkClass('/saved')}>
            <Heart className="h-5 w-5" />
            <span>Saved</span>
          </Link>
        </>
      )}

      {isEmployer && (
        <>
          <Link
            to="/dashboard"
            onClick={() => setMobileOpen(false)}
            className={navLinkClass('/dashboard', ['/dashboard', '/employer/jobs', '/jobs/new'])}
          >
            <Briefcase className="h-5 w-5" />
            <span>My Jobs</span>
          </Link>
          <Link
            to="/company"
            onClick={() => setMobileOpen(false)}
            className={navLinkClass('/company')}
          >
            <Building2 className="h-5 w-5" />
            <span>Company</span>
          </Link>
        </>
      )}

      {isCandidate && (
        <Link
          to="/dashboard"
          onClick={() => setMobileOpen(false)}
          className={navLinkClass('/dashboard')}
        >
          <User className="h-5 w-5" />
          <span>Dashboard</span>
        </Link>
      )}
    </>
  ) : (
    <>
      <Link to="/jobs" onClick={() => setMobileOpen(false)} className={navLinkClass('/jobs')}>
        Jobs
      </Link>
      <Link
        to="/register"
        onClick={() => setMobileOpen(false)}
        className="text-secondary-700 hover:text-secondary-900 px-3 py-2 font-medium transition-colors"
      >
        For employers
      </Link>
    </>
  )

  const authCluster = user ? (
    <div className="flex items-center gap-3 border-t border-secondary-200 pt-3 md:border-t-0 md:pt-0">
      <Link
        to="/profile"
        onClick={() => setMobileOpen(false)}
        className="flex items-center gap-2 text-secondary-600 hover:text-secondary-900 px-2 py-1 rounded-lg hover:bg-secondary-50"
      >
        <Settings className="h-4 w-4" />
        <span className="md:hidden">Settings</span>
      </Link>
      <div className="text-sm">
        <p className="font-medium text-secondary-900">{profile?.full_name || 'User'}</p>
        <p className="text-secondary-500 capitalize">{profile?.role}</p>
      </div>
      <button
        onClick={handleSignOut}
        aria-label="Sign Out"
        className="flex items-center gap-2 text-secondary-600 hover:text-red-600 px-3 py-2 rounded-lg hover:bg-red-50 transition-colors"
      >
        <LogOut className="h-5 w-5" />
        <span className="md:hidden">Sign Out</span>
      </button>
    </div>
  ) : (
    <>
      <Link
        to="/register"
        onClick={() => setMobileOpen(false)}
        className="bg-primary-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-primary-700 transition-colors text-center"
      >
        Get Started
      </Link>
      <Link
        to="/login"
        onClick={() => setMobileOpen(false)}
        className="inline-flex items-center justify-center gap-2 bg-secondary-900 text-white px-4 py-2 rounded-lg font-semibold hover:bg-secondary-800 transition-colors text-center"
      >
        <LogIn className="h-4 w-4" aria-hidden="true" />
        Sign in
      </Link>
    </>
  )

  const darkToggle = (
    <button
      onClick={() => setDark(!dark)}
      className="p-2 rounded-lg text-secondary-600 hover:bg-secondary-100 transition-colors"
      aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      {dark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
    </button>
  )

  return (
    <nav
      aria-label="Main"
      className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-secondary-200"
    >
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo */}
          <div className="flex items-center shrink-0">
            <Link to="/" className="flex items-center gap-2">
              <MapPin className="h-5 w-5 text-primary-600" />
              <span className="text-xl font-bold tracking-tight text-primary-700">GeoJobs</span>
            </Link>
          </div>

          {/* Centered page links */}
          <div className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-1 md:flex">
            {pageLinks}
          </div>

          {/* Right cluster */}
          <div className="ml-auto hidden items-center gap-2 md:flex">
            {authCluster}
            {darkToggle}
          </div>

          {/* Mobile Hamburger */}
          <div className="flex items-center gap-2 md:hidden">
            {darkToggle}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-menu"
              className="p-2 rounded-lg text-secondary-600 hover:bg-secondary-100 transition-colors"
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            >
              {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div id="mobile-menu" className="md:hidden border-t border-secondary-200 bg-white">
          <nav aria-label="Mobile" className="px-4 py-3 space-y-1">
            {pageLinks}
            {authCluster}
          </nav>
        </div>
      )}
    </nav>
  )
}
