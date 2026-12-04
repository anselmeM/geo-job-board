export function JobCardSkeleton() {
  return (
    <div className="bg-white rounded-xl shadow-sm p-5 border border-secondary-100 animate-pulse">
      <div className="flex justify-between items-start">
        <div className="flex-1">
          <div className="h-5 bg-secondary-200 rounded w-2/3 mb-2" />
          <div className="h-4 bg-secondary-200 rounded w-1/3" />
        </div>
        <div className="h-6 w-16 bg-secondary-200 rounded-full" />
      </div>
      <div className="flex flex-wrap gap-3 mt-3">
        <div className="h-4 w-24 bg-secondary-200 rounded" />
        <div className="h-4 w-20 bg-secondary-200 rounded" />
        <div className="h-4 w-28 bg-secondary-200 rounded" />
      </div>
    </div>
  )
}

export function JobListSkeleton({ count = 5 }) {
  return (
    <div className="space-y-4">
      {Array.from({ length: count }).map((_, i) => (
        <JobCardSkeleton key={i} />
      ))}
    </div>
  )
}

export function StatCardSkeleton() {
  return (
    <div className="bg-white rounded-xl shadow-sm p-6 border border-secondary-100 animate-pulse">
      <div className="h-4 bg-secondary-200 rounded w-24 mb-3" />
      <div className="h-8 bg-secondary-200 rounded w-16" />
    </div>
  )
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-8 bg-secondary-200 rounded w-48" />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <StatCardSkeleton key={i} />
        ))}
      </div>
      <JobListSkeleton count={3} />
    </div>
  )
}
