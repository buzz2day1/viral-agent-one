import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'

export function useCredits() {
  return useQuery({
    queryKey: ['user-credits'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('user_credits')
        .select('amount, last_updated')
        .single()

      if (error) throw error
      return data
    }
  })
}
