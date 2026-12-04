import { useQuery } from '@tanstack/react-query'
import analyticsService from '../services/analyticsService'
import { useAuth } from '../contexts/AuthContext'

export const analyticsKeys = {
  all: ['analytics'],
  job: (jobId) => [...analyticsKeys.all, 'job', jobId],
  views: (jobId, days) => [...analyticsKeys.all, 'views', jobId, days],
  candidateApplications: (userId) => ['applications', 'candidate', userId],
}

export function useJobAnalytics(jobId) {
  return useQuery({
    queryKey: analyticsKeys.job(jobId),
    queryFn: () => analyticsService.getJobAnalytics(jobId),
    enabled: !!jobId,
  })
}

export function useViewsTimeline(jobId, days = 14) {
  return useQuery({
    queryKey: analyticsKeys.views(jobId, days),
    queryFn: () => analyticsService.getViewsTimeline(jobId, days),
    enabled: !!jobId,
  })
}

export function useCandidateApplications() {
  const { user } = useAuth()
  return useQuery({
    queryKey: analyticsKeys.candidateApplications(user?.id),
    queryFn: () => analyticsService.getCandidateApplications(user.id),
    enabled: !!user,
  })
}
