import { useQuery } from '@tanstack/react-query'
import companyService from '../services/companyService'
import { useAuth } from '../contexts/AuthContext'

export function useCompany() {
  const { user } = useAuth()
  return useQuery({
    queryKey: ['company', user?.id],
    queryFn: () => companyService.getCompanyByEmployer(user.id),
    enabled: !!user,
  })
}
