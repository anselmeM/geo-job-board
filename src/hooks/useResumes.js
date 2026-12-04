import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import resumeService from '../services/resumeService'
import { useAuth } from '../contexts/AuthContext'

export const resumeKeys = {
  all: ['resumes'],
  list: (userId) => [...resumeKeys.all, userId],
}

export function useResumes() {
  const { user } = useAuth()
  return useQuery({
    queryKey: resumeKeys.list(user?.id),
    queryFn: () => resumeService.getResumes(user.id),
    enabled: !!user,
  })
}

export function useDeleteResume() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id) => resumeService.deleteResume(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: resumeKeys.all })
    },
  })
}

export function useSetPrimaryResume() {
  const queryClient = useQueryClient()
  const { user } = useAuth()
  return useMutation({
    mutationFn: (id) => resumeService.setPrimaryResume(id, user.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: resumeKeys.all })
    },
  })
}
