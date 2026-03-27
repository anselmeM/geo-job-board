import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { supabase } from '../lib/supabase'
import { Link } from 'react-router-dom'
import { Briefcase, MapPin, DollarSign, Calendar, Loader, Heart, Send, FileText, Trash2 } from 'lucide-react'
import ResumeUploader from '../components/ResumeUploader'
import resumeService from '../services/resumeService'

export default function CandidateDashboard() {
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [savedJobs, setSavedJobs] = useState([])
  const [appliedJobs, setAppliedJobs] = useState([])
  const [resumes, setResumes] = useState([])
  const [resumesLoading, setResumesLoading] = useState(true)

  useEffect(() => {
    if (user) {
      loadData()
    }
  }, [user])

  async function loadData() {
    setLoading(true)
    try {
      // Load saved jobs (favorites)
      const { data: favorites } = await supabase
        .from('favorites')
        .select('job_id, jobs(*)')
        .eq('candidate_id', user.id)
      
      if (favorites) {
        setSavedJobs(favorites.map(f => f.jobs).flat())
      }

      // Load applied jobs
      const { data: applications } = await supabase
        .from('applications')
        .select('*, jobs(*)')
        .eq('candidate_id', user.id)
      
      if (applications) {
        setAppliedJobs(applications.map(a => ({ ...a.jobs, application_status: a.status, applied_at: a.applied_at })))
      }

      // Load resumes
      setResumesLoading(true)
      try {
        const data = await resumeService.getResumes()
        setResumes(data || [])
      } catch {
        console.log('No resumes yet')
        setResumes([])
      } finally {
        setResumesLoading(false)
      }
    } catch {
      console.error('Error loading data')
    } finally {
      setLoading(false)
    }
  }

  async function handleDeleteResume(id) {
    try {
      await resumeService.deleteResume(id)
      setResumes(resumes.filter(r => r.id !== id))
    } catch (err) {
      console.error('Error deleting resume:', err)
    }
  }

  async function handleSetPrimary(id) {
    try {
      await resumeService.setPrimaryResume(id, user.id)
      setResumes(resumes.map(r => ({ ...r, is_primary: r.id === id })))
    } catch (err) {
      console.error('Error setting primary resume:', err)
    }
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

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader className="h-8 w-8 animate-spin text-primary-600" />
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="text-2xl font-bold text-secondary-900 mb-6">My Dashboard</h1>

      <div className="grid gap-8">
        {/* Resumes Section */}
        <section>
          <div className="flex items-center gap-2 mb-4">
            <FileText className="h-5 w-5 text-primary-600" />
            <h2 className="text-lg font-semibold text-secondary-900">My Resumes</h2>
          </div>
          
          <div className="bg-white rounded-xl shadow-sm p-6 border border-secondary-100">
            {resumesLoading ? (
              <div className="flex items-center justify-center py-4">
                <Loader className="h-6 w-6 animate-spin text-primary-600" />
              </div>
            ) : resumes.length > 0 ? (
              <div className="space-y-3 mb-4">
                {resumes.map(resume => (
                  <div key={resume.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <FileText className="w-5 h-5 text-primary-600" />
                      <div>
                        <p className="font-medium text-gray-900">{resume.filename}</p>
                        <p className="text-sm text-gray-500">
                          {new Date(resume.created_at).toLocaleDateString()}
                          {resume.is_primary && <span className="ml-2 text-green-600">• Primary</span>}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {!resume.is_primary && (
                        <button
                          onClick={() => handleSetPrimary(resume.id)}
                          className="text-sm text-gray-500 hover:text-primary-600"
                        >
                          Set as primary
                        </button>
                      )}
                      <button
                        onClick={() => handleDeleteResume(resume.id)}
                        className="text-gray-400 hover:text-red-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : null}
            
            <ResumeUploader 
              candidateId={user.id} 
              onUploadComplete={(resume) => {
                setResumes([...resumes, resume])
              }}
            />
          </div>
        </section>
        {/* Saved Jobs Section */}
        <section>
          <div className="flex items-center gap-2 mb-4">
            <Heart className="h-5 w-5 text-red-500" />
            <h2 className="text-lg font-semibold text-secondary-900">Saved Jobs</h2>
          </div>
          
          {savedJobs.length === 0 ? (
            <div className="bg-white rounded-xl shadow-sm p-6 border border-secondary-100 text-center">
              <p className="text-secondary-500">No saved jobs yet. Browse jobs and click the heart to save them.</p>
              <Link to="/jobs" className="text-primary-600 hover:text-primary-700 font-medium mt-2 inline-block">
                Browse Jobs →
              </Link>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {savedJobs.map(job => (
                <Link
                  key={job.id}
                  to={`/jobs/${job.id}`}
                  className="bg-white rounded-xl shadow-sm p-5 border border-secondary-100 hover:shadow-md transition-shadow"
                >
                  <h3 className="font-semibold text-secondary-900">{job.title}</h3>
                  <p className="text-secondary-600 text-sm">{job.company_name}</p>
                  <div className="flex flex-wrap gap-2 mt-2 text-sm text-secondary-500">
                    {job.location_city && (
                      <span className="flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        {job.location_city}
                      </span>
                    )}
                    {formatSalary(job) && (
                      <span className="flex items-center gap-1">
                        <DollarSign className="h-3 w-3" />
                        {formatSalary(job)}
                      </span>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Applied Jobs Section */}
        <section>
          <div className="flex items-center gap-2 mb-4">
            <Send className="h-5 w-5 text-primary-600" />
            <h2 className="text-lg font-semibold text-secondary-900">My Applications</h2>
          </div>
          
          {appliedJobs.length === 0 ? (
            <div className="bg-white rounded-xl shadow-sm p-6 border border-secondary-100 text-center">
              <p className="text-secondary-500">No applications yet. Apply to jobs you're interested in!</p>
              <Link to="/jobs" className="text-primary-600 hover:text-primary-700 font-medium mt-2 inline-block">
                Find Jobs →
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {appliedJobs.map(job => (
                <Link
                  key={job.id}
                  to={`/jobs/${job.id}`}
                  className="bg-white rounded-xl shadow-sm p-5 border border-secondary-100 hover:shadow-md transition-shadow block"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-semibold text-secondary-900">{job.title}</h3>
                      <p className="text-secondary-600 text-sm">{job.company_name}</p>
                      <div className="flex flex-wrap gap-2 mt-2 text-sm text-secondary-500">
                        {job.location_city && (
                          <span className="flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {job.location_city}
                          </span>
                        )}
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          Applied {new Date(job.applied_at).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      job.application_status === 'pending' ? 'bg-amber-100 text-amber-700' :
                      job.application_status === 'viewed' ? 'bg-blue-100 text-blue-700' :
                      job.application_status === 'accepted' ? 'bg-green-100 text-green-700' :
                      'bg-red-100 text-red-700'
                    }`}>
                      {job.application_status}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}