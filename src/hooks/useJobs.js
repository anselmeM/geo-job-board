import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { jobService } from '../services/jobService'
import { useAuth } from '../contexts/AuthContext'

export const jobKeys = {
  all: ['jobs'],
  lists: () => [...jobKeys.all, 'list'],
  list: (filters) => [...jobKeys.lists(), filters],
  details: () => [...jobKeys.all, 'detail'],
  detail: (id) => [...jobKeys.details(), id],
  employer: (employerId) => [...jobKeys.all, 'employer', employerId],
}

export const savedJobKeys = {
  all: ['savedJobs'],
  list: (userId) => [...savedJobKeys.all, userId],
}

export const appliedJobKeys = {
  all: ['appliedJobs'],
  list: (userId) => [...appliedJobKeys.all, userId],
}

export function useJobs(filters = {}, page = 1) {
  return useQuery({
    queryKey: jobKeys.list({ ...filters, page }),
    queryFn: () => jobService.getJobs(filters, { page }),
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

export function useSavedJobs() {
  const { user } = useAuth()
  return useQuery({
    queryKey: savedJobKeys.list(user?.id),
    queryFn: () => jobService.getSavedJobs(user.id),
    enabled: !!user,
  })
}

export function useAppliedJobs() {
  const { user } = useAuth()
  return useQuery({
    queryKey: appliedJobKeys.list(user?.id),
    queryFn: () => jobService.getAppliedJobs(user.id),
    enabled: !!user,
  })
}

export function useToggleFavorite() {
  const queryClient = useQueryClient()
  const { user } = useAuth()

  return useMutation({
    mutationFn: async ({ jobId, isFavorited }) => {
      if (isFavorited) {
        await jobService.removeFavorite(user.id, jobId)
      } else {
        await jobService.addFavorite(user.id, jobId)
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: savedJobKeys.all })
      queryClient.invalidateQueries({ queryKey: ['favorite'] })
    },
  })
}

export function useJobApplications(jobId) {
  return useQuery({
    queryKey: ['employerApplications', jobId],
    queryFn: () => jobService.getJobApplications(jobId),
    enabled: !!jobId,
  })
}

export function useUpdateApplicationStatus() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ applicationId, status }) =>
      jobService.updateApplicationStatus(applicationId, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: appliedJobKeys.all })
      queryClient.invalidateQueries({ queryKey: ['employerApplications'] })
      queryClient.invalidateQueries({ queryKey: ['analytics'] })
    },
  })
}

export function useSubmitApplication() {
  const queryClient = useQueryClient()
  const { user } = useAuth()

  return useMutation({
    mutationFn: (applicationData) =>
      jobService.submitApplication({ ...applicationData, candidate_id: user.id }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: appliedJobKeys.all })
    },
  })
}
