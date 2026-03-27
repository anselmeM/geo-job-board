import { Clock, Eye, CheckCircle, XCircle, FileText } from 'lucide-react'

const STATUS_CONFIG = {
  pending: {
    icon: Clock,
    color: 'text-yellow-600',
    bgColor: 'bg-yellow-100',
    label: 'Pending',
    description: 'Application submitted',
  },
  viewed: {
    icon: Eye,
    color: 'text-blue-600',
    bgColor: 'bg-blue-100',
    label: 'Viewed',
    description: 'Employer reviewed your application',
  },
  accepted: {
    icon: CheckCircle,
    color: 'text-green-600',
    bgColor: 'bg-green-100',
    label: 'Accepted',
    description: 'Congratulations! You were accepted',
  },
  rejected: {
    icon: XCircle,
    color: 'text-red-600',
    bgColor: 'bg-red-100',
    label: 'Rejected',
    description: 'Application was not selected',
  },
}

export function ApplicationTimeline({ timeline, className = '' }) {
  if (!timeline || timeline.length === 0) {
    return (
      <div className={`text-sm text-gray-500 ${className}`}>
        <Clock className="inline w-4 h-4 mr-1" />
        Applied on {new Date().toLocaleDateString()}
      </div>
    )
  }

  return (
    <div className={`relative ${className}`}>
      {/* Vertical line */}
      <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gray-200" />
      
      {/* Timeline events */}
      <div className="space-y-4">
        {timeline.map((event, index) => {
          const config = STATUS_CONFIG[event.status] || STATUS_CONFIG.pending
          const Icon = config.icon
          const isLatest = index === timeline.length - 1
          
          return (
            <div key={event.id || index} className="relative flex items-start gap-3">
              {/* Icon */}
              <div className={`relative z-10 flex items-center justify-center w-8 h-8 rounded-full ${config.bgColor}`}>
                <Icon className={`w-4 h-4 ${config.color}`} />
              </div>
              
              {/* Content */}
              <div className="flex-1 pt-0.5">
                <p className="text-sm font-medium text-gray-900">
                  {config.label}
                  {isLatest && (
                    <span className="ml-2 text-xs text-gray-500">(Current)</span>
                  )}
                </p>
                <p className="text-xs text-gray-500">
                  {new Date(event.created_at).toLocaleString()}
                </p>
                {event.note && (
                  <p className="text-xs text-gray-600 mt-1">{event.note}</p>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export function ApplicationStatusBadge({ status, className = '' }) {
  const config = STATUS_CONFIG[status] || STATUS_CONFIG.pending
  const Icon = config.icon

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${config.bgColor} ${config.color} ${className}`}>
      <Icon className="w-3.5 h-3.5" />
      {config.label}
    </span>
  )
}

export function ApplicationCard({ application, onClick }) {
  const { job, status, applied_at, timeline } = application
  const statusConfig = STATUS_CONFIG[status] || STATUS_CONFIG.pending
  const StatusIcon = statusConfig.icon

  return (
    <div 
      onClick={onClick}
      className="bg-white rounded-xl border border-gray-200 p-4 hover:border-primary-300 cursor-pointer transition-colors"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-gray-900 truncate">{job?.title}</h3>
          <p className="text-sm text-gray-600 truncate">{job?.company_name}</p>
          
          <div className="flex items-center gap-3 mt-2 text-xs text-gray-500">
            <span>{job?.location_city}</span>
            <span>•</span>
            <span className="capitalize">{job?.job_type}</span>
            {job?.salary_min && job?.salary_max && (
              <>
                <span>•</span>
                <span>${job.salary_min.toLocaleString()} - ${job.salary_max.toLocaleString()}</span>
              </>
            )}
          </div>
        </div>

        <ApplicationStatusBadge status={status} />
      </div>

      {/* Timeline Preview */}
      <div className="mt-4 pt-4 border-t border-gray-100">
        <ApplicationTimeline 
          timeline={timeline} 
          currentStatus={status} 
          className="text-xs"
        />
      </div>

      {/* Applied Date */}
      <div className="mt-3 text-xs text-gray-500 flex items-center gap-1">
        <FileText className="w-3.5 h-3.5" />
        Applied {new Date(applied_at).toLocaleDateString()}
      </div>
    </div>
  )
}

export default ApplicationTimeline