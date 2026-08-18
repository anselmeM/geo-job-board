import { useQuery } from '@tanstack/react-query'
import analyticsService from '../services/analyticsService'

export function useJobAnalytics(jobId) {
  return useQuery({
    queryKey: ['analytics', 'job', jobId],
    queryFn: () => analyticsService.getJobAnalytics(jobId),
    enabled: !!jobId,
  })
}

export function useViewsTimeline(jobId, days = 14) {
  return useQuery({
    queryKey: ['analytics', 'views', jobId, days],
    queryFn: () => analyticsService.getViewsTimeline(jobId, days),
    enabled: !!jobId,
  })
}