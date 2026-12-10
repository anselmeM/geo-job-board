import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import { ToastProvider } from './contexts/ToastContext'
import Navbar from './components/Navbar'
import BackToTop from './components/BackToTop'
import ProtectedRoute from './components/ProtectedRoute'
import ErrorBoundary from './components/ErrorBoundary'
import { Loader } from 'lucide-react'

const Landing = lazy(() => import('./pages/Landing'))
const Login = lazy(() => import('./pages/Login'))
const Register = lazy(() => import('./pages/Register'))
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'))
const ResetPassword = lazy(() => import('./pages/ResetPassword'))
const PrivacyPolicy = lazy(() => import('./pages/PrivacyPolicy'))
const TermsOfService = lazy(() => import('./pages/TermsOfService'))
const Dashboard = lazy(() => import('./pages/Dashboard'))
const JobSearch = lazy(() => import('./pages/JobSearch'))
const JobDetail = lazy(() => import('./pages/JobDetail'))
const Profile = lazy(() => import('./pages/Profile'))
const CreateJob = lazy(() => import('./pages/CreateJob'))
const EditJob = lazy(() => import('./pages/EditJob'))
const EmployerDashboard = lazy(() => import('./pages/EmployerDashboard'))
const CandidateDashboard = lazy(() => import('./pages/CandidateDashboard'))
const CompanyProfile = lazy(() => import('./pages/CompanyProfile'))
const JobAnalytics = lazy(() => import('./pages/JobAnalytics'))
const MobileCandidate = lazy(() => import('./pages/MobileCandidate'))

function PageLoader() {
  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <Loader className="h-8 w-8 animate-spin text-primary-600" />
    </div>
  )
}

function AppLayout() {
  const { pathname } = useLocation()
  // The mobile app ships its own header and tab bar.
  const hideNavbar = pathname.startsWith('/mobile')

  return (
    <div className="min-h-screen bg-secondary-50">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <ErrorBoundary>
        {!hideNavbar && <Navbar />}
        <main id="main-content">
          <Suspense fallback={<PageLoader />}>
            <Routes>
              {/* Public routes */}
              <Route path="/" element={<Landing />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password" element={<ResetPassword />} />
              <Route path="/privacy" element={<PrivacyPolicy />} />
              <Route path="/terms" element={<TermsOfService />} />

              {/* Protected routes - General */}
              <Route
                path="/jobs"
                element={
                  <ProtectedRoute>
                    <JobSearch />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/jobs/:id"
                element={
                  <ProtectedRoute>
                    <JobDetail />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                }
              />
              {/* Protected routes - Candidates */}
              <Route
                path="/mobile"
                element={
                  <ProtectedRoute requireCandidate>
                    <MobileCandidate />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/saved"
                element={
                  <ProtectedRoute requireCandidate>
                    <CandidateDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    <Profile />
                  </ProtectedRoute>
                }
              />

              {/* Protected routes - Employers */}
              <Route
                path="/jobs/new"
                element={
                  <ProtectedRoute requireEmployer>
                    <CreateJob />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/employer/jobs"
                element={
                  <ProtectedRoute requireEmployer>
                    <EmployerDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/jobs/:id/edit"
                element={
                  <ProtectedRoute requireEmployer>
                    <EditJob />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/company"
                element={
                  <ProtectedRoute requireEmployer>
                    <CompanyProfile />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/employer/jobs/:id/analytics"
                element={
                  <ProtectedRoute requireEmployer>
                    <JobAnalytics />
                  </ProtectedRoute>
                }
              />

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </main>
      </ErrorBoundary>
    </div>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <BrowserRouter>
          <AppLayout />
        </BrowserRouter>
      </ToastProvider>
      <BackToTop />
    </AuthProvider>
  )
}
