import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { Link, Copy, CheckCircle, DollarSign, Users, TrendingUp, Gift } from 'lucide-react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/supabase';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

const plans = [
  { name: 'Starter', price: 39, commission: 11.70 },
  { name: 'Unlimited', price: 67, commission: 20.10 },
  { name: 'Agency', price: 97, commission: 29.10 },
  { name: 'White Label', price: 197, commission: 59.10 },
];

interface AffiliateData {
  affiliateCode: string;
  totalEarnings: number;
  totalReferrals: number;
  conversionRate: number;
}

const AffiliatePage = () => {
  const { user } = useAuth();
  const [copied, setCopied] = useState(false);
  const [affiliateData, setAffiliateData] = useState<AffiliateData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const fetchAffiliateData = async () => {
      try {
        // Create affiliate link if it doesn't exist
        const { data: affiliateLink, error: linkError } = await supabase.rpc('create_affiliate_link', {
          user_uuid: user.id
        });

        if (linkError) {
          console.error('Error creating affiliate link:', linkError);
          setLoading(false);
          return;
        }

        // Fetch affiliate commissions and stats
        const { data: affiliateLinkData } = await supabase
          .from('affiliate_links')
          .select('id')
          .eq('user_id', user.id)
          .single();

        if (affiliateLinkData) {
          const { data: commissions, error: commissionsError } = await supabase
            .from('affiliate_commissions')
            .select('amount, created_at')
            .eq('affiliate_id', affiliateLinkData.id);

          if (commissionsError) {
            console.error('Error fetching commissions:', commissionsError);
          }

          // Calculate stats
          const totalEarnings = commissions?.reduce((sum, commission) => sum + commission.amount, 0) || 0;
          const totalReferrals = commissions?.length || 0;
          const conversionRate = totalReferrals > 0 ? (totalReferrals / Math.max(totalReferrals * 10, 1)) * 100 : 0; // Simplified calculation

          setAffiliateData({
            affiliateCode: affiliateLink,
            totalEarnings,
            totalReferrals,
            conversionRate: Math.min(conversionRate, 100) // Cap at 100%
          });
        }
      } catch (error) {
        console.error('Error fetching affiliate data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchAffiliateData();
  }, [user]);

  // Redirect if not authenticated
  if (!user) {
    return <Navigate to="/login" />;
  }

  const referralLink = `https://viralagentone.com/ref/${affiliateData?.affiliateCode || 'loading'}`;

  const copyLink = () => {
    navigator.clipboard.writeText(referralLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      <Navbar />

      <main className="pt-32 pb-24">
        <div className="container-luxury">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <div className="inline-flex items-center gap-2 glass-card px-6 py-3 mb-6 neon-border">
              <DollarSign size={20} className="text-primary" />
              <span className="text-primary font-bold">30% COMMISSION</span>
              <span className="text-foreground">On All Plans</span>
            </div>
            <h1 className="font-syne font-bold text-4xl md:text-5xl text-foreground mb-4">
              Your Affiliate Dashboard
            </h1>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Earn 30% commission on every plan, every sale. Share your unique link and start earning today.
            </p>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12"
          >
            <div className="glass-card p-6 text-center hover:neon-border transition-all duration-500">
              <DollarSign size={32} className="text-primary mx-auto mb-4" />
              <p className="text-3xl font-syne font-bold text-foreground">
                ${loading ? '...' : affiliateData?.totalEarnings.toFixed(2) || '0.00'}
              </p>
              <p className="text-muted-foreground">Total Earnings</p>
            </div>
            <div className="glass-card p-6 text-center hover:neon-border transition-all duration-500">
              <Users size={32} className="text-primary mx-auto mb-4" />
              <p className="text-3xl font-syne font-bold text-foreground">
                {loading ? '...' : affiliateData?.totalReferrals || 0}
              </p>
              <p className="text-muted-foreground">Total Referrals</p>
            </div>
            <div className="glass-card p-6 text-center hover:neon-border transition-all duration-500">
              <TrendingUp size={32} className="text-primary mx-auto mb-4" />
              <p className="text-3xl font-syne font-bold text-foreground">
                {loading ? '...' : `${affiliateData?.conversionRate.toFixed(1) || '0.0'}%`}
              </p>
              <p className="text-muted-foreground">Conversion Rate</p>
            </div>
          </motion.div>

          {/* Referral Link */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="glass-card p-8 mb-12 neon-border"
          >
            <div className="flex items-center gap-3 mb-6">
              <Link size={24} className="text-primary" />
              <h2 className="font-syne font-bold text-xl text-foreground">Your Referral Link</h2>
            </div>
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 glass p-4 rounded-xl border border-border">
                <p className="text-foreground font-mono text-sm break-all">{referralLink}</p>
              </div>
              <button
                onClick={copyLink}
                className="btn-neon py-4 px-8 flex items-center justify-center gap-2"
              >
                {copied ? (
                  <>
                    <CheckCircle size={20} />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy size={20} />
                    <span>Copy Link</span>
                  </>
                )}
              </button>
            </div>
            <p className="text-sm text-muted-foreground mt-4">
              Share this link anywhere. When someone signs up through your link, you earn 30% of their purchase.
            </p>
          </motion.div>

          {/* Commission Structure */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mb-12"
          >
            <h2 className="font-syne font-bold text-2xl text-foreground mb-6 text-center">
              Commission Per Plan
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {plans.map((plan, index) => (
                <motion.div
                  key={plan.name}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 + index * 0.1 }}
                  whileHover={{ scale: 1.05, y: -5 }}
                  className="glass-card p-6 text-center group hover:neon-border transition-all duration-500"
                >
                  <h3 className="font-syne font-bold text-lg text-foreground mb-2">{plan.name}</h3>
                  <p className="text-muted-foreground text-sm mb-4">Price: ${plan.price}</p>
                  <div className="glass px-4 py-3 rounded-xl">
                    <p className="text-2xl font-bold text-primary">${plan.commission.toFixed(2)}</p>
                    <p className="text-xs text-muted-foreground">per sale (30%)</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* How It Works */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="glass-card p-8"
          >
            <h2 className="font-syne font-bold text-2xl text-foreground mb-8 text-center">
              How It Works
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                { step: '1', title: 'Share Your Link', desc: 'Copy your unique referral link and share it on social media, email, or anywhere.' },
                { step: '2', title: 'They Sign Up', desc: 'When someone clicks your link and purchases any plan, the sale is tracked to you.' },
                { step: '3', title: 'Get Paid', desc: 'Earn 30% commission on every sale. Payments processed monthly via PayPal.' },
              ].map((item, index) => (
                <div key={index} className="text-center">
                  <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-4 neon-glow">
                    <span className="text-primary font-bold text-xl">{item.step}</span>
                  </div>
                  <h3 className="font-syne font-bold text-lg text-foreground mb-2">{item.title}</h3>
                  <p className="text-muted-foreground text-sm">{item.desc}</p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default AffiliatePage;
