import { useEffect, useState } from 'react'
import { User } from '@supabase/supabase-js'
import { supabase } from '@/lib/supabase'

export function useAuth() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    try {
      // Get initial session
      supabase.auth.getSession().then(({ data: { session }, error }) => {
        if (error) {
          setError(error.message)
        } else {
          setUser(session?.user ?? null)
        }
        setLoading(false)
      })

      // Listen for auth changes
      const { data: { subscription } } = supabase.auth.onAuthStateChange(
        async (event, session) => {
          const currentUser = session?.user ?? null

          // Process referral for new signups
          if (event === 'SIGNED_IN' && currentUser && session) {
            const referralCode = localStorage.getItem('referralCode')
            if (referralCode) {
              try {
                // Get affiliate link data
                const { data: affiliateData, error: affiliateError } = await supabase
                  .from('affiliate_links')
                  .select('id, user_id')
                  .eq('affiliate_code', referralCode)
                  .eq('is_active', true)
                  .single();

                if (affiliateError || !affiliateData) {
                  console.warn('Invalid referral code during processing:', referralCode);
                  localStorage.removeItem('referralCode');
                } else {
                  // Check if user is already referred
                  const { data: existingReferral } = await supabase
                    .from('affiliate_commissions')
                    .select('id')
                    .eq('referred_user_id', currentUser.id)
                    .single();

                  if (!existingReferral) {
                    // Create referral record
                    const { error: referralError } = await supabase
                      .from('affiliate_commissions')
                      .insert({
                        affiliate_id: affiliateData.id,
                        referred_user_id: currentUser.id,
                        amount: 0, // Will be updated when they make purchases
                        description: 'Referral signup'
                      });

                    if (!referralError) {
                      console.log('Referral processed successfully');
                      localStorage.removeItem('referralCode');
                    }
                  } else {
                    localStorage.removeItem('referralCode');
                  }
                }
              } catch (error) {
                console.error('Error processing referral:', error);
              }
            }
          }

          setUser(currentUser)
          setLoading(false)
        }
      )

      return () => subscription.unsubscribe()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication error')
      setLoading(false)
    }
  }, [])

  const signOut = async () => {
    try {
      await supabase.auth.signOut()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign out error')
    }
  }

  return { user, loading, error, signOut }
}
