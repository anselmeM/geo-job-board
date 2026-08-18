import { Search, Heart, FileText, BarChart3 } from 'lucide-react'

export function EmptyState({ icon: Icon = Search, title, description, action }) {
  return (
    <div className="bg-white rounded-xl shadow-sm p-12 border border-secondary-100 text-center">
      <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-secondary-100 mb-4">
        <Icon className="h-8 w-8 text-secondary-400" />
      </div>
      <h3 className="text-lg font-medium text-secondary-900">{title}</h3>
      {description && (
        <p className="text-secondary-500 mt-1 max-w-sm mx-auto">{description}</p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

export function NoJobsFound() {
  return (
    <EmptyState
      icon={Search}
      title="No jobs found"
      description="Try adjusting your filters or search terms to find what you're looking for."
    />
  )
}

export function NoSavedJobs() {
  return (
    <EmptyState
      icon={Heart}
      title="No saved jobs yet"
      description="Save jobs you're interested in to review them later."
    />
  )
}

export function NoApplications() {
  return (
    <EmptyState
      icon={FileText}
      title="No applications yet"
      description="Start applying to jobs to track your applications here."
    />
  )
}

export function NoAnalytics() {
  return (
    <EmptyState
      icon={BarChart3}
      title="No analytics data"
      description="Analytics will appear once candidates start viewing your job posting."
    />
  )
}