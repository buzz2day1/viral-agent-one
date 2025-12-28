import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { supabase } from '@/lib/supabase'

export function useCredits() {
  const queryClient = useQueryClient()
  const location = useLocation()

  // Refetch credits when navigating back to dashboard
  useEffect(() => {
    if (location.pathname.startsWith('/dashboard')) {
      queryClient.invalidateQueries({ queryKey: ['user-credits'] })
    }
  }, [location.pathname, queryClient])

  return useQuery({
    queryKey: ['user-credits'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('user_credits')
        .select('amount, last_updated')
        .maybeSingle()

      if (error) throw error

      // If no credits row exists yet, return default values
      return data || { amount: 0, last_updated: null }
    },
    retry: (failureCount, error) => {
      // Don't retry on 406 errors (query issues)
      if (error && typeof error === 'object' && 'message' in error) {
        const err = error as { message?: string; code?: string }
        if (err.message?.includes('406') || err.code === 'PGRST116') {
          return false
        }
      }
      return failureCount < 3
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  })
}
