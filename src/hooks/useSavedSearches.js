import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import searchService from '../services/searchService'
import { useAuth } from '../contexts/AuthContext'

export const savedSearchKeys = {
  all: ['savedSearches'],
  list: (userId) => [...savedSearchKeys.all, userId],
}

export function useSavedSearches() {
  const { user, isCandidate } = useAuth()
  return useQuery({
    queryKey: savedSearchKeys.list(user?.id),
    queryFn: () => searchService.getSavedSearches(user.id),
    enabled: !!user && isCandidate,
  })
}

export function useSaveSearch() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ userId, name, searchQuery }) =>
      searchService.saveSearch(userId, name, searchQuery),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: savedSearchKeys.all })
    },
  })
}

export function useDeleteSavedSearch() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id) => searchService.deleteSavedSearch(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: savedSearchKeys.all })
    },
  })
}
