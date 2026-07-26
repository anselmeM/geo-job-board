import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { jobService } from '../services/jobService'
import companyService from '../services/companyService'
import analyticsService from '../services/analyticsService'
import resumeService from '../services/resumeService'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'

export const jobKeys = {
  all: ['jobs'],
  lists: () => [...jobKeys.all, 'list'],
  list: (filters) => [...jobKeys.lists(), filters],
  details: () => [...jobKeys.all, 'detail'],
  detail: (id) => [...jobKeys.details(), id],
  employer: (employerId) => [...jobKeys.all, 'employer', employerId],
}

export function useJobs(filters = {}) {
  return useQuery({
    queryKey: jobKeys.list(filters),
    queryFn: () => jobService.getJobs(filters),
    placeholderData: (prev) => prev,
  })
}

export function useJob(id) {
  return useQuery({
    queryKey: jobKeys.detail(id),
    queryFn: () => jobService.getJobById(id),
    enabled: !!id,
  })
}

export function useEmployerJobs() {
  const { user } = useAuth()
  return useQuery({
    queryKey: jobKeys.employer(user?.id),
    queryFn: () => jobService.getEmployerJobs(user.id),
    enabled: !!user,
  })
}

export function useCreateJob() {
  const queryClient = useQueryClient()
  const { user } = useAuth()

  return useMutation({
    mutationFn: (jobData) => jobService.createJob(jobData, user.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: jobKeys.all })
    },
  })
}

export function useUpdateJob() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, updates }) => jobService.updateJob(id, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: jobKeys.all })
    },
  })
}

export function useDeleteJob() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id) => jobService.deleteJob(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: jobKeys.all })
    },
  })
}

export function useCompany() {
  const { user } = useAuth()
  return useQuery({
    queryKey: ['company', user?.id],
    queryFn: () => companyService.getCompanyByEmployer(user.id),
    enabled: !!user,
  })
}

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

export function useResumes() {
  const { user } = useAuth()
  return useQuery({
    queryKey: ['resumes', user?.id],
    queryFn: () => resumeService.getResumes(),
    enabled: !!user,
  })
}

export function useSavedJobs() {
  const { user } = useAuth()
  return useQuery({
    queryKey: ['savedJobs', user?.id],
    queryFn: async () => {
      const { data } = await supabase
        .from('favorites')
        .select('job_id, jobs(*)')
        .eq('candidate_id', user.id)
      return data?.map((f) => f.jobs).flat().filter(Boolean) || []
    },
    enabled: !!user,
  })
}

export function useAppliedJobs() {
  const { user } = useAuth()
  return useQuery({
    queryKey: ['appliedJobs', user?.id],
    queryFn: async () => {
      const { data } = await supabase
        .from('applications')
        .select('*, jobs(*)')
        .eq('candidate_id', user.id)
      return data?.map((a) => ({
        ...a.jobs,
        application_status: a.status,
        applied_at: a.applied_at,
      })) || []
    },
    enabled: !!user,
  })
}
