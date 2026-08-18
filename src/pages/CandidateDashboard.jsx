import { useAuth } from '../contexts/AuthContext'
import ResumeUploader from '../components/ResumeUploader'
import resumeService from '../services/resumeService'
import { formatSalary, formatPostedDate } from '../utils/format'
import { Calendar, DollarSign, FileText, Heart, Loader, MapPin, Send, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useResumes } from '../hooks/useResumes'
import { useSavedJobs, useAppliedJobs } from '../hooks/useJobs'
import { useQueryClient } from '@tanstack/react-query'

export default function CandidateDashboard() {
  const { user } = useAuth()
  const { data: resumes = [], isLoading: resumesLoading } = useResumes()
  const { data: savedJobs = [] } = useSavedJobs()
  const { data: appliedJobs = [], isLoading: applicationsLoading } = useAppliedJobs()
  const queryClient = useQueryClient()

  const isLoading = resumesLoading || applicationsLoading

  async function handleDeleteResume(id) {
    try {
      await resumeService.deleteResume(id)
      queryClient.invalidateQueries({ queryKey: ['resumes', user.id] })
    } catch (err) {
      console.error('Error deleting resume:', err)
    }
  }

  async function handleSetPrimary(id) {
    try {
      await resumeService.setPrimaryResume(id, user.id)
      queryClient.invalidateQueries({ queryKey: ['resumes', user.id] })
    } catch (err) {
      console.error('Error setting primary resume:', err)
    }
  }

  if (isLoading) {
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
                          {formatPostedDate(resume.created_at)}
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
              onUploadComplete={() => {
                queryClient.invalidateQueries({ queryKey: ['resumes', user.id] })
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
                          Applied {formatPostedDate(job.applied_at)}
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