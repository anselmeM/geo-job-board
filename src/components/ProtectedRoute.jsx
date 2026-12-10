import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

export default function ProtectedRoute({
  children,
  requireEmployer = false,
  requireCandidate = false,
}) {
  const { user, profile, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  if (requireEmployer && profile?.role !== 'employer') {
    return <Navigate to="/dashboard" replace />
  }

  if (requireCandidate && profile?.role !== 'candidate') {
    return <Navigate to="/dashboard" replace />
  }

  return children
}
