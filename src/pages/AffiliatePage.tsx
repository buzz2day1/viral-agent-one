import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { Link, Copy, CheckCircle, DollarSign, Users, TrendingUp, Gift, ArrowRight, Zap, BarChart3, Wallet, CreditCard, UserPlus, Eye, MousePointer } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { affiliateApi } from '@/lib/api';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

const plans = [
  { name: 'Starter', price: 39, commission: 11.70 },
  { name: 'Unlimited', price: 67, commission: 20.10 },
  { name: 'Agency', price: 97, commission: 29.10 },
  { name: 'White Label', price: 197, commission: 59.10 },
];

interface AffiliateStats {
  has_affiliate_link: boolean;
  affiliate_code: string | null;
  total_earnings: number;
  total_referrals: number;
  conversion_rate: number;
  commission_rate: number;
  total_clicks: number;
  total_sales: number;
  is_active: boolean;
}

interface LiveStats {
  today_clicks: number;
  total_clicks: number;
  conversion_rate: number;
}

// Trading Chart Component
const TradingChart = ({ data, title, color }: { data: { value: number; label: string }[], title: string, color: string }) => {
  const maxValue = Math.max(...data.map(d => d.value));
  const minValue = Math.min(...data.map(d => d.value));

  return (
    <div className="glass-card p-6">
      <h3 className="font-syne font-bold text-lg text-foreground mb-4 flex items-center gap-2">
        <BarChart3 size={20} className={color} />
        {title}
      </h3>
      <div className="flex items-end justify-between h-32 gap-1">
        {data.map((item, index) => {
          const height = ((item.value - minValue) / (maxValue - minValue || 1)) * 100;
          const isPositive = item.value >= 0;

          return (
            <div key={index} className="flex flex-col items-center flex-1">
              <motion.div
                initial={{ height: 0 }}
                animate={{ height: `${Math.max(height, 2)}%` }}
                transition={{ delay: index * 0.1, duration: 0.5 }}
                className={`w-full rounded-t-sm ${isPositive ? 'bg-green-500' : 'bg-red-500'} relative`}
              >
                {/* Candle body */}
                <div className={`w-1 h-full mx-auto rounded-sm ${color.replace('text-', 'bg-')}`} />
                {/* Wick */}
                <div className="absolute top-0 left-1/2 w-0.5 h-2 bg-gray-400 transform -translate-x-1/2 -translate-y-1" />
                <div className="absolute bottom-0 left-1/2 w-0.5 h-2 bg-gray-400 transform -translate-x-1/2 translate-y-1" />
              </motion.div>
              <span className="text-xs text-muted-foreground mt-2 rotate-45 origin-top">
                {item.label}
              </span>
            </div>
          );
        })}
      </div>
      <div className="flex justify-between items-center mt-4 pt-4 border-t border-border">
        <span className="text-sm text-muted-foreground">Current: {data[data.length - 1]?.value || 0}</span>
        <span className="text-sm text-muted-foreground">Avg: {(data.reduce((a, b) => a + b.value, 0) / data.length).toFixed(1)}</span>
      </div>
    </div>
  );
};

// Non-logged-in CTA component
const AffiliateCTA = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      <Navbar />

      <main className="pt-32 pb-24">
        <div className="container-luxury">
          {/* Hero Section */}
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
            <h1 className="font-syne font-bold text-5xl md:text-6xl text-foreground mb-6">
              Earn <span className="text-primary">$59.10</span> Per Sale
            </h1>
            <p className="text-muted-foreground text-xl max-w-3xl mx-auto mb-8">
              Join our affiliate program and earn 30% commission on every Viral Agent One sale. No monthly fees, unlimited payouts, and real-time tracking.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={() => navigate('/signup')}
                className="btn-neon px-8 py-4 text-lg flex items-center justify-center gap-2 group"
              >
                <UserPlus size={24} />
                <span>Join Affiliate Program</span>
                <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
              </button>
              <button
                onClick={() => navigate('/login')}
                className="glass-card px-8 py-4 text-lg hover:neon-border transition-all duration-300"
              >
                Already have account? Login
              </button>
            </div>
          </motion.div>

          {/* Commission Structure */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mb-16"
          >
            <h2 className="font-syne font-bold text-3xl text-foreground mb-8 text-center">
              Commission Per Plan
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {plans.map((plan, index) => (
                <motion.div
                  key={plan.name}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 + index * 0.1 }}
                  whileHover={{ scale: 1.05, y: -5 }}
                  className="glass-card p-8 text-center group hover:neon-border transition-all duration-500"
                >
                  <h3 className="font-syne font-bold text-xl text-foreground mb-4">{plan.name}</h3>
                  <p className="text-muted-foreground text-lg mb-6">Plan Price: ${plan.price}</p>
                  <div className="glass px-6 py-4 rounded-xl mb-4">
                    <p className="text-4xl font-bold text-primary mb-2">${plan.commission.toFixed(2)}</p>
                    <p className="text-sm text-muted-foreground">Your Commission (30%)</p>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Sell 10 plans = <span className="text-primary font-bold">${(plan.commission * 10).toFixed(2)}</span>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Sample Dashboard Preview */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mb-16"
          >
            <h2 className="font-syne font-bold text-3xl text-foreground mb-8 text-center">
              Your Affiliate Dashboard Preview
            </h2>
            <div className="glass-card p-8">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <div className="text-center">
                  <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-4">
                    <DollarSign size={32} className="text-primary" />
                  </div>
                  <p className="text-2xl font-bold text-primary">$1,247.50</p>
                  <p className="text-muted-foreground">Total Earnings</p>
                </div>
                <div className="text-center">
                  <div className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-4">
                    <Users size={32} className="text-green-500" />
                  </div>
                  <p className="text-2xl font-bold text-green-500">47</p>
                  <p className="text-muted-foreground">Total Referrals</p>
                </div>
                <div className="text-center">
                  <div className="w-16 h-16 rounded-full bg-blue-500/20 flex items-center justify-center mx-auto mb-4">
                    <TrendingUp size={32} className="text-blue-500" />
                  </div>
                  <p className="text-2xl font-bold text-blue-500">23.5%</p>
                  <p className="text-muted-foreground">Conversion Rate</p>
                </div>
                <div className="text-center">
                  <div className="w-16 h-16 rounded-full bg-purple-500/20 flex items-center justify-center mx-auto mb-4">
                    <Wallet size={32} className="text-purple-500" />
                  </div>
                  <p className="text-2xl font-bold text-purple-500">$891.20</p>
                  <p className="text-muted-foreground">Available Balance</p>
                </div>
              </div>

              {/* Sample Charts */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <TradingChart
                  data={[
                    { value: 5, label: 'Jan' }, { value: 12, label: 'Feb' }, { value: 8, label: 'Mar' },
                    { value: 15, label: 'Apr' }, { value: 22, label: 'May' }, { value: 18, label: 'Jun' }
                  ]}
                  title="Monthly Referrals"
                  color="text-green-500"
                />
                <TradingChart
                  data={[
                    { value: 89, label: 'Jan' }, { value: 234, label: 'Feb' }, { value: 156, label: 'Mar' },
                    { value: 312, label: 'Apr' }, { value: 467, label: 'May' }, { value: 389, label: 'Jun' }
                  ]}
                  title="Monthly Commission ($)"
                  color="text-primary"
                />
              </div>
            </div>
          </motion.div>

          {/* How It Works */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="mb-16"
          >
            <h2 className="font-syne font-bold text-3xl text-foreground mb-12 text-center">
              How It Works
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                {
                  step: '1',
                  title: 'Join & Get Your Link',
                  desc: 'Sign up for free and get your unique affiliate link instantly. No setup fees or monthly costs.',
                  icon: UserPlus
                },
                {
                  title: 'Share & Promote',
                  desc: 'Share your link on social media, email, blog, or anywhere. Use our marketing materials and tools.',
                  icon: Zap
                },
                {
                  title: 'Earn & Get Paid',
                  desc: 'Earn 30% commission on every sale. Track everything in real-time and get paid monthly via PayPal.',
                  icon: DollarSign
                },
              ].map((item, index) => (
                <div key={index} className="text-center">
                  <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-6 neon-glow">
                    {index === 0 ? (
                      <span className="text-primary font-bold text-xl">{item.step}</span>
                    ) : (
                      <item.icon size={32} className="text-primary" />
                    )}
                  </div>
                  <h3 className="font-syne font-bold text-xl text-foreground mb-4">{item.title}</h3>
                  <p className="text-muted-foreground text-lg">{item.desc}</p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Final CTA */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="text-center glass-card p-12"
          >
            <h2 className="font-syne font-bold text-3xl text-foreground mb-4">
              Ready to Start Earning?
            </h2>
            <p className="text-muted-foreground text-lg mb-8 max-w-2xl mx-auto">
              Join thousands of successful affiliates already earning with Viral Agent One. Start your passive income journey today.
            </p>
            <button
              onClick={() => navigate('/signup')}
              className="btn-neon px-12 py-6 text-xl flex items-center justify-center gap-3 mx-auto group"
            >
              <Gift size={28} />
              <span>Start Earning Today</span>
              <ArrowRight size={24} className="group-hover:translate-x-2 transition-transform" />
            </button>
          </motion.div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

// Logged-in Dashboard Component
const AffiliateDashboard = () => {
  const { user } = useAuth();
  const [affiliateData, setAffiliateData] = useState<AffiliateStats | null>(null);
  const [liveStats, setLiveStats] = useState<LiveStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [withdrawalAmount, setWithdrawalAmount] = useState('');
  const [withdrawalMethod, setWithdrawalMethod] = useState('paypal');
  const [paypalEmail, setPaypalEmail] = useState('');
  const [processingWithdrawal, setProcessingWithdrawal] = useState(false);

  useEffect(() => {
    const fetchAffiliateData = async () => {
      try {
        // Get affiliate stats using the API
        const stats = await affiliateApi.getAffiliateStats();
        setAffiliateData(stats);

        // Get live stats
        const liveStats = await affiliateApi.getLiveClickStats();
        setLiveStats(liveStats);
      } catch (error) {
        console.error('Error fetching affiliate data:', error);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchAffiliateData();
    }
  }, [user]);

  const referralLink = `https://viralagentone.com/ref/${affiliateData?.affiliate_code || 'loading'}`;

  const copyLink = () => {
    navigator.clipboard.writeText(referralLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleWithdrawal = async () => {
    if (!withdrawalAmount || parseFloat(withdrawalAmount) < 10) {
      alert('Minimum withdrawal amount is $10');
      return;
    }

    if (withdrawalMethod === 'paypal' && !paypalEmail) {
      alert('Please enter your PayPal email address');
      return;
    }

    setProcessingWithdrawal(true);

    try {
      let paymentDetails: Record<string, unknown> = {};

      if (withdrawalMethod === 'paypal') {
        paymentDetails = { paypal_email: paypalEmail };
      } else if (withdrawalMethod === 'bank_transfer') {
        // Bank details would be collected from the form
        paymentDetails = { bank_details: 'To be implemented' };
      } else if (withdrawalMethod === 'crypto') {
        // Crypto details would be collected from the form
        paymentDetails = { crypto_details: 'To be implemented' };
      }

      const result = await affiliateApi.requestWithdrawal(
        parseFloat(withdrawalAmount),
        withdrawalMethod,
        paymentDetails
      );

      if (result.success) {
        alert('Withdrawal request submitted successfully!');
        setWithdrawalAmount('');
        setPaypalEmail('');
        // Refresh affiliate data
        const stats = await affiliateApi.getAffiliateStats();
        setAffiliateData(stats);
      } else {
        alert(result.message || 'Withdrawal failed');
      }
    } catch (error) {
      console.error('Withdrawal error:', error);
      alert('Failed to process withdrawal. Please try again.');
    } finally {
      setProcessingWithdrawal(false);
    }
  };

  // Mock data for charts (replace with real data later)
  const referralsData = [
    { value: 3, label: 'Jan' }, { value: 7, label: 'Feb' }, { value: 5, label: 'Mar' },
    { value: 12, label: 'Apr' }, { value: 8, label: 'May' }, { value: 15, label: 'Jun' }
  ];

  const earningsData = [
    { value: 89, label: 'Jan' }, { value: 203, label: 'Feb' }, { value: 145, label: 'Mar' },
    { value: 356, label: 'Apr' }, { value: 278, label: 'May' }, { value: 412, label: 'Jun' }
  ];

  const withdrawnData = [
    { value: -50, label: 'Jan' }, { value: -75, label: 'Feb' }, { value: -0, label: 'Mar' },
    { value: -100, label: 'Apr' }, { value: -0, label: 'May' }, { value: -125, label: 'Jun' }
  ];

  const balanceData = [
    { value: 39, label: 'Jan' }, { value: 167, label: 'Feb' }, { value: 312, label: 'Mar' },
    { value: 568, label: 'Apr' }, { value: 746, label: 'May' }, { value: 1033, label: 'Jun' }
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-12 h-12 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading your affiliate dashboard...</p>
        </div>
      </div>
    );
  }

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
              <span className="text-primary font-bold">AFFILIATE DASHBOARD</span>
            </div>
            <h1 className="font-syne font-bold text-4xl md:text-5xl text-foreground mb-4">
              Welcome back, {user?.user_metadata?.full_name || 'Affiliate'}
            </h1>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Track your performance, manage referrals, and maximize your earnings with real-time analytics.
            </p>
          </motion.div>

          {/* Key Stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12"
          >
            <div className="glass-card p-6 text-center hover:neon-border transition-all duration-500">
              <DollarSign size={32} className="text-primary mx-auto mb-4" />
              <p className="text-3xl font-syne font-bold text-foreground">
                ${affiliateData?.total_earnings?.toFixed(2) || '0.00'}
              </p>
              <p className="text-muted-foreground">Total Earnings</p>
            </div>
            <div className="glass-card p-6 text-center hover:neon-border transition-all duration-500">
              <Users size={32} className="text-green-500 mx-auto mb-4" />
              <p className="text-3xl font-syne font-bold text-foreground">
                {affiliateData?.total_referrals || 0}
              </p>
              <p className="text-muted-foreground">Total Referrals</p>
            </div>
            <div className="glass-card p-6 text-center hover:neon-border transition-all duration-500">
              <TrendingUp size={32} className="text-blue-500 mx-auto mb-4" />
              <p className="text-3xl font-syne font-bold text-foreground">
                {affiliateData?.conversion_rate?.toFixed(1) || '0.0'}%
              </p>
              <p className="text-muted-foreground">Conversion Rate</p>
            </div>
            <div className="glass-card p-6 text-center hover:neon-border transition-all duration-500">
              <Wallet size={32} className="text-purple-500 mx-auto mb-4" />
              <p className="text-3xl font-syne font-bold text-foreground">
                ${(affiliateData?.total_earnings || 0).toFixed(2)}
              </p>
              <p className="text-muted-foreground">Available Balance</p>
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
              Share this link anywhere. When someone signs up through your link, you earn 30% commission instantly tracked.
            </p>
          </motion.div>

          {/* Trading Charts */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mb-12"
          >
            <h2 className="font-syne font-bold text-2xl text-foreground mb-6 text-center">
              Performance Analytics
            </h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <TradingChart data={referralsData} title="Monthly Referrals" color="text-green-500" />
              <TradingChart data={earningsData} title="Monthly Commission ($)" color="text-primary" />
              <TradingChart data={withdrawnData} title="Monthly Withdrawals ($)" color="text-red-500" />
              <TradingChart data={balanceData} title="Balance Growth ($)" color="text-purple-500" />
            </div>
          </motion.div>

          {/* Withdrawal Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="glass-card p-8 mb-12"
          >
            <h2 className="font-syne font-bold text-2xl text-foreground mb-6 flex items-center gap-3">
              <CreditCard size={28} className="text-primary" />
              Withdraw Earnings
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Withdrawal Form */}
              <div>
                <h3 className="font-syne font-semibold text-lg text-foreground mb-4">Request Withdrawal</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-muted-foreground mb-2">
                      Withdrawal Amount ($)
                    </label>
                    <input
                      type="number"
                      min="10"
                      max={affiliateData?.total_earnings || 0}
                      step="0.01"
                      value={withdrawalAmount}
                      onChange={(e) => setWithdrawalAmount(e.target.value)}
                      placeholder="Minimum $10"
                      className="w-full glass px-4 py-3 rounded-xl border border-border focus:border-primary focus:outline-none transition-colors"
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      Available: ${(affiliateData?.total_earnings || 0).toFixed(2)}
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-muted-foreground mb-2">
                      Payment Method
                    </label>
                    <select
                      value={withdrawalMethod}
                      onChange={(e) => setWithdrawalMethod(e.target.value)}
                      className="w-full glass px-4 py-3 rounded-xl border border-border focus:border-primary focus:outline-none transition-colors"
                    >
                      <option value="paypal">PayPal</option>
                      <option value="bank_transfer">Bank Transfer</option>
                      <option value="crypto">Cryptocurrency</option>
                      <option value="other">Other</option>
                    </select>
                  </div>

                  {withdrawalMethod === 'paypal' && (
                    <div>
                      <label className="block text-sm font-medium text-muted-foreground mb-2">
                        PayPal Email Address
                      </label>
                      <input
                        type="email"
                        value={paypalEmail}
                        onChange={(e) => setPaypalEmail(e.target.value)}
                        placeholder="your-paypal@email.com"
                        className="w-full glass px-4 py-3 rounded-xl border border-border focus:border-primary focus:outline-none transition-colors"
                        required
                      />
                      <p className="text-xs text-muted-foreground mt-1">
                        Funds will be sent to this PayPal account instantly
                      </p>
                    </div>
                  )}

                  {withdrawalMethod === 'bank_transfer' && (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-sm font-medium text-muted-foreground mb-1">
                          Bank Account Details
                        </label>
                        <textarea
                          placeholder="Account Holder Name, Bank Name, Account Number, IFSC/SWIFT Code, etc."
                          className="w-full glass px-4 py-3 rounded-xl border border-border focus:border-primary focus:outline-none transition-colors resize-none"
                          rows={4}
                        />
                      </div>
                    </div>
                  )}

                  {withdrawalMethod === 'crypto' && (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-sm font-medium text-muted-foreground mb-1">
                          Cryptocurrency Details
                        </label>
                        <select className="w-full glass px-4 py-3 rounded-xl border border-border focus:border-primary focus:outline-none transition-colors mb-2">
                          <option value="btc">Bitcoin (BTC)</option>
                          <option value="eth">Ethereum (ETH)</option>
                          <option value="usdt">Tether (USDT)</option>
                          <option value="usdc">USD Coin (USDC)</option>
                        </select>
                        <input
                          type="text"
                          placeholder="Your wallet address"
                          className="w-full glass px-4 py-3 rounded-xl border border-border focus:border-primary focus:outline-none transition-colors"
                        />
                      </div>
                    </div>
                  )}

                  <button
                    onClick={handleWithdrawal}
                    disabled={processingWithdrawal || !withdrawalAmount || parseFloat(withdrawalAmount) < 10}
                    className="btn-neon w-full py-3 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {processingWithdrawal ? (
                      <>
                        <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2"></div>
                        Processing...
                      </>
                    ) : (
                      <>
                        <CreditCard size={20} className="mr-2" />
                        Request Withdrawal
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Withdrawal Info */}
              <div>
                <h3 className="font-syne font-semibold text-lg text-foreground mb-4">Withdrawal Information</h3>
                <div className="space-y-4">
                  <div className="glass p-4 rounded-xl">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-muted-foreground">Minimum Withdrawal</span>
                      <span className="font-semibold text-primary">$10.00</span>
                    </div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-muted-foreground">Processing Time</span>
                      <span className="font-semibold text-foreground">2-5 Business Days</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Available Balance</span>
                      <span className="font-semibold text-green-500">${(affiliateData?.total_earnings || 0).toFixed(2)}</span>
                    </div>
                  </div>

                  <div className="glass p-4 rounded-xl">
                    <h4 className="font-semibold text-foreground mb-3">Supported Payment Methods</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                        <span>PayPal (Instant)</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                        <span>Bank Transfer (2-3 days)</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                        <span>Cryptocurrency (1-2 days)</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Commission Structure */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="mb-12"
          >
            <h2 className="font-syne font-bold text-2xl text-foreground mb-6 text-center">
              Commission Structure
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {plans.map((plan, index) => (
                <motion.div
                  key={plan.name}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.7 + index * 0.1 }}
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
        </div>
      </main>

      <Footer />
    </div>
  );
};

const AffiliatePage = () => {
  const { user } = useAuth();

  if (!user) {
    return <AffiliateCTA />;
  }

  return <AffiliateDashboard />;
};

export default AffiliatePage;
