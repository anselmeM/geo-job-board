import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import analyticsService from '../services/analyticsService'
import { 
  ArrowLeft, 
  Loader2, 
  Eye, 
  Users, 
  TrendingUp, 
  BarChart3,
  Calendar,
  MapPin
} from 'lucide-react'

// Note: In production, install recharts: npm install recharts
// For now, we'll create a simple chart component

function SimpleLineChart({ data, dataKey, color = '#3B82F6' }) {
  const maxValue = Math.max(...data.map(d => d[dataKey]), 1)
  
  return (
    <div className="flex items-end gap-1 h-32">
      {data.map((item, index) => (
        <div
          key={index}
          className="flex-1 rounded-t"
          style={{
            height: `${(item[dataKey] / maxValue) * 100}%`,
            backgroundColor: color,
            minHeight: '4px',
          }}
          title={`${item.date}: ${item[dataKey]} views`}
        />
      ))}
    </div>
  )
}

function SimpleBarChart({ data, categories, colors }) {
  const maxValue = Math.max(...categories.map(cat => 
    Math.max(...data.map(d => d[cat]), 0)
  ), 1)
  
  return (
    <div className="flex items-end gap-4 h-32">
      {categories.map((cat, catIndex) => (
        <div key={cat} className="flex-1 flex flex-col items-center">
          <div 
            className="w-full rounded-t"
            style={{
              height: `${(data[0]?.[cat] || 0) / maxValue * 100}%`,
              backgroundColor: colors[catIndex],
              minHeight: '4px',
            }}
          />
          <span className="text-xs text-gray-500 mt-2 capitalize">{cat}</span>
        </div>
      ))}
    </div>
  )
}

export default function JobAnalytics() {
  const { id } = useParams()
  const { profile } = useAuth()
  const navigate = useNavigate()
  
  const [loading, setLoading] = useState(true)
  const [analytics, setAnalytics] = useState(null)
  const [timeline, setTimeline] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    if (!profile || profile.role !== 'employer') {
      navigate('/dashboard')
      return
    }

    loadAnalytics()
  }, [id, profile])

  const loadAnalytics = async () => {
    try {
      setLoading(true)
      
      const [analyticsData, timelineData] = await Promise.all([
        analyticsService.getJobAnalytics(id),
        analyticsService.getViewsTimeline(id, 14),
      ])
      
      setAnalytics(analyticsData)
      setTimeline(timelineData)
    } catch (err) {
      console.error('Error loading analytics:', err)
      setError('Failed to load job analytics')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
          {error}
        </div>
        <button
          onClick={() => navigate('/employer/jobs')}
          className="mt-4 flex items-center gap-2 text-primary-600 hover:text-primary-700"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Jobs
        </button>
      </div>
    )
  }

  if (!analytics) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <p className="text-gray-500">Job not found</p>
        <button
          onClick={() => navigate('/employer/jobs')}
          className="mt-4 flex items-center gap-2 text-primary-600 hover:text-primary-700"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Jobs
        </button>
      </div>
    )
  }

  const { job, totalViews, applicationCount, conversionRate, statusBreakdown } = analytics

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <button
          onClick={() => navigate('/employer/jobs')}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Jobs
        </button>
        
        <h1 className="text-2xl font-bold text-gray-900">{job.title}</h1>
        <div className="flex items-center gap-2 text-gray-600 mt-1">
          <span>{job.company_name}</span>
          {job.location_city && (
            <>
              <span>•</span>
              <MapPin className="w-4 h-4" />
              <span>{job.location_city}, {job.location_country}</span>
            </>
          )}
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Eye className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Total Views</p>
              <p className="text-2xl font-bold text-gray-900">{totalViews}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-100 rounded-lg">
              <Users className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Applications</p>
              <p className="text-2xl font-bold text-gray-900">{applicationCount}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-100 rounded-lg">
              <TrendingUp className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Conversion Rate</p>
              <p className="text-2xl font-bold text-gray-900">{conversionRate}%</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-orange-100 rounded-lg">
              <BarChart3 className="w-5 h-5 text-orange-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Active</p>
              <p className="text-2xl font-bold text-gray-900">
                {job.is_active ? 'Yes' : 'No'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Views Over Time */}
      {timeline.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-200 p-6 mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">
              <Calendar className="inline w-5 h-5 mr-2" />
              Views Over Time (14 days)
            </h2>
          </div>
          <SimpleLineChart data={timeline} dataKey="views" color="#3B82F6" />
          <div className="flex justify-between mt-2 text-xs text-gray-500">
            <span>{timeline[0]?.date}</span>
            <span>{timeline[timeline.length - 1]?.date}</span>
          </div>
        </div>
      )}

      {/* Application Status Breakdown */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-8">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          Application Status
        </h2>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center p-4 bg-yellow-50 rounded-lg">
            <p className="text-2xl font-bold text-yellow-700">{statusBreakdown.pending}</p>
            <p className="text-sm text-yellow-600">Pending</p>
          </div>
          
          <div className="text-center p-4 bg-blue-50 rounded-lg">
            <p className="text-2xl font-bold text-blue-700">{statusBreakdown.viewed}</p>
            <p className="text-sm text-blue-600">Viewed</p>
          </div>
          
          <div className="text-center p-4 bg-green-50 rounded-lg">
            <p className="text-2xl font-bold text-green-700">{statusBreakdown.accepted}</p>
            <p className="text-sm text-green-600">Accepted</p>
          </div>
          
          <div className="text-center p-4 bg-red-50 rounded-lg">
            <p className="text-2xl font-bold text-red-700">{statusBreakdown.rejected}</p>
            <p className="text-sm text-red-600">Rejected</p>
          </div>
        </div>
      </div>

      {/* Job Details */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          Job Details
        </h2>
        
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-gray-500">Job Type</p>
            <p className="font-medium text-gray-900 capitalize">{job.job_type}</p>
          </div>
          
          <div>
            <p className="text-gray-500">Salary Range</p>
            <p className="font-medium text-gray-900">
              {job.salary_min && job.salary_max
                ? `$${job.salary_min.toLocaleString()} - $${job.salary_max.toLocaleString()} ${job.salary_currency}`
                : 'Not specified'}
            </p>
          </div>
          
          <div>
            <p className="text-gray-500">Posted</p>
            <p className="font-medium text-gray-900">
              {new Date(job.created_at).toLocaleDateString()}
            </p>
          </div>
          
          <div>
            <p className="text-gray-500">Deadline</p>
            <p className="font-medium text-gray-900">
              {job.application_deadline
                ? new Date(job.application_deadline).toLocaleDateString()
                : 'None'}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}