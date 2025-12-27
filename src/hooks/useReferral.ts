import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { supabase } from '@/lib/supabase';

export const useReferral = () => {
  const location = useLocation();

  useEffect(() => {
    // Check for referral code in URL path
    const pathSegments = location.pathname.split('/');
    const refIndex = pathSegments.findIndex(segment => segment === 'ref');

    if (refIndex !== -1 && refIndex < pathSegments.length - 1) {
      const referralCode = pathSegments[refIndex + 1];

      // Store referral code in localStorage
      if (referralCode && referralCode !== 'loading') {
        localStorage.setItem('referralCode', referralCode);

        // Check if referral code is valid
        supabase
          .from('affiliate_links')
          .select('id, user_id')
          .eq('affiliate_code', referralCode)
          .eq('is_active', true)
          .single()
          .then(({ data, error }) => {
            if (error || !data) {
              console.warn('Invalid referral code:', referralCode);
              localStorage.removeItem('referralCode');
            }
          });
      }
    }
  }, [location.pathname]);

  const processReferral = async (userId: string) => {
    const referralCode = localStorage.getItem('referralCode');

    if (!referralCode) return;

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
        return;
      }

      // Check if user is already referred
      const { data: existingReferral } = await supabase
        .from('affiliate_commissions')
        .select('id')
        .eq('referred_user_id', userId)
        .single();

      if (existingReferral) {
        console.log('User already referred');
        localStorage.removeItem('referralCode');
        return;
      }

      // Create referral record
      const { error: referralError } = await supabase
        .from('affiliate_commissions')
        .insert({
          affiliate_id: affiliateData.id,
          referred_user_id: userId,
          amount: 0, // Will be updated when they make purchases
          description: 'Referral signup'
        });

      if (referralError) {
        console.error('Error processing referral:', referralError);
      } else {
        console.log('Referral processed successfully');
        localStorage.removeItem('referralCode');
      }
    } catch (error) {
      console.error('Error processing referral:', error);
    }
  };

  const getStoredReferralCode = () => {
    return localStorage.getItem('referralCode');
  };

  return {
    processReferral,
    getStoredReferralCode
  };
};
