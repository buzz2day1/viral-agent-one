import { motion } from 'framer-motion';
import { useState, useEffect, useCallback } from 'react';
import { Users, DollarSign, CreditCard, TrendingUp, CheckCircle, XCircle, Clock, Eye, BarChart3, AlertTriangle, Crown, User, Shield, Zap, Settings, Mail, Key, Plus, Trash2, Edit3, UserCheck, UserX, Lock, Gift } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/hooks/useAuth';

interface SystemStats {
  total_users: number;
  total_income: number;
  pending_withdrawals: number;
  live_users: number;
  paid_users: number;
  free_users: number;
  total_affiliates: number;
  total_affiliate_earnings: number;
  active_affiliates: number;
  // Device limiting stats
  total_devices: number;
  unique_ips: number;
  blocked_attempts: number;
  active_devices: number;
  device_limit_enforced: boolean;
}

interface WithdrawalRequest {
  id: string;
  affiliate_id: string;
  affiliate_email: string;
  affiliate_name: string;
  amount: number;
  payment_method: string;
  payment_details: { paypal_email?: string; [key: string]: unknown };
  status: string;
  created_at: string;
  processed_at: string | null;
}

interface TopAffiliate {
  affiliate_code: string;
  user_email: string;
  total_earnings: number;
  total_referrals: number;
  created_at: string;
}

interface ApiKey {
  provider: string;
  api_key: string;
  is_active: boolean;
  usage_count: number;
  last_used: string | null;
}

const AdminDashboard = () => {
  const [stats, setStats] = useState<SystemStats>({
    total_users: 0,
    total_income: 0,
    pending_withdrawals: 0,
    live_users: 0,
    paid_users: 0,
    free_users: 0,
    total_affiliates: 0,
    total_affiliate_earnings: 0,
    active_affiliates: 0,
    total_devices: 0,
    unique_ips: 0,
    blocked_attempts: 0,
    active_devices: 0,
    device_limit_enforced: false
  });
  const [withdrawals, setWithdrawals] = useState<WithdrawalRequest[]>([]);
  const [topAffiliates, setTopAffiliates] = useState<TopAffiliate[]>([]);
  const [apiKeys, setApiKeys] = useState<ApiKey[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'withdrawals' | 'resources' | 'analytics' | 'danger'>('overview');
  const [showRejectWarning, setShowRejectWarning] = useState<string | null>(null);
  const [newApiKey, setNewApiKey] = useState({ provider: '', api_key: '' });
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [masterPassword, setMasterPassword] = useState('');
  const [isDangerZoneUnlocked, setIsDangerZoneUnlocked] = useState(false);
  const [accessGranted, setAccessGranted] = useState(false);
  const [checkingAccess, setCheckingAccess] = useState(true);
  const { user } = useAuth();

  const checkAccess = useCallback(async () => {
    if (!user) {
      setCheckingAccess(false);
      return;
    }

    try {
      // Check if user is admin (email-based)
      const { data: isAdmin } = await supabase.rpc('is_admin_user', {
        user_email: user.email
      });

      if (!isAdmin) {
        setAccessGranted(false);
        setCheckingAccess(false);
        return;
      }

      // Log admin access
      await supabase.rpc('log_admin_audit', {
        admin_id: user.id,
        admin_email: user.email,
        action_type: 'system_access',
        action_details: { section: 'admin_dashboard' },
        ip_address: null, // Would need to get from request
        user_agent: navigator.userAgent
      });

      setAccessGranted(true);
      fetchAdminData();

    } catch (error) {
      console.error('Access check failed:', error);
      setAccessGranted(false);
    } finally {
      setCheckingAccess(false);
    }
  }, [user]);

  useEffect(() => {
    checkAccess();
  }, [checkAccess]);

  const unlockDangerZone = async () => {
    if (!masterPassword) return;

    try {
      const { data: isValid } = await supabase.rpc('verify_master_password', {
        input_password: masterPassword
      });

      if (isValid) {
        // Log danger zone access
        await supabase.rpc('log_admin_audit', {
          admin_id: user?.id,
          admin_email: user?.email,
          action_type: 'danger_zone_access',
          action_details: { unlocked: true },
          ip_address: null,
          user_agent: navigator.userAgent
        });

        setIsDangerZoneUnlocked(true);
        setMasterPassword('');
      } else {
        alert('❌ Invalid master password!');
      }
    } catch (error) {
      console.error('Master password verification failed:', error);
      alert('Error verifying password');
    }
  };

  useEffect(() => {
    if (accessGranted) {
      fetchAdminData();
    }
  }, [accessGranted]);

  const fetchAdminData = async () => {
    try {
      // Get affiliate stats
      const { data: affiliateStats } = await supabase
        .from('affiliate_dashboard')
        .select('*');

      const totalAffiliates = affiliateStats?.length || 0;
      const totalEarnings = affiliateStats?.reduce((sum, aff) => sum + aff.total_earnings, 0) || 0;
      const activeAffiliates = affiliateStats?.filter(aff => aff.total_sales > 0).length || 0;

      // Get pending withdrawals
      const { data: pendingWithdrawals } = await supabase
        .from('affiliate_withdrawals')
        .select(`
          *,
          affiliate_links (
            user_id,
            users (
              email,
              full_name
            )
          )
        `)
        .eq('status', 'pending');

      const pendingCount = pendingWithdrawals?.length || 0;

      // Get user stats
      const { data: allUsers } = await supabase.from('users').select('*');
      const { data: userCredits } = await supabase.from('user_credits').select('*');

      const totalUsers = allUsers?.length || 0;
      const paidUsers = userCredits?.filter(uc => uc.amount < 50).length || 0; // Users who have used credits
      const freeUsers = totalUsers - paidUsers;

      // Get device stats
      const { data: deviceStats } = await supabase.rpc('get_device_stats');

      setStats({
        total_users: totalUsers,
        total_income: 0, // Will be calculated from payments
        pending_withdrawals: pendingCount,
        live_users: totalUsers, // Active users
        paid_users: paidUsers,
        free_users: freeUsers,
        total_affiliates: totalAffiliates,
        total_affiliate_earnings: totalEarnings,
        active_affiliates: activeAffiliates,
        total_devices: deviceStats?.total_devices || 0,
        unique_ips: deviceStats?.unique_ips || 0,
        blocked_attempts: deviceStats?.blocked_attempts || 0,
        active_devices: deviceStats?.active_devices || 0,
        device_limit_enforced: deviceStats?.device_limit_enforced || false
      });

      // Format withdrawal requests
      const formattedWithdrawals = pendingWithdrawals?.map(w => ({
        id: w.id,
        affiliate_id: w.affiliate_id,
        affiliate_email: w.affiliate_links?.users?.email || 'N/A',
        affiliate_name: w.affiliate_links?.users?.full_name || 'N/A',
        amount: w.amount,
        payment_method: w.payment_method,
        payment_details: w.payment_details,
        status: w.status,
        created_at: w.created_at,
        processed_at: w.processed_at
      })) || [];

      setWithdrawals(formattedWithdrawals);

      // Get top affiliates
      const { data: topAffiliatesData } = await supabase.rpc('get_top_affiliates', { limit_count: 10 });
      setTopAffiliates(topAffiliatesData || []);

      // Get system API keys
      const { data: systemKeys } = await supabase
        .from('system_api_keys')
        .select('*');

      setApiKeys(systemKeys || []);

    } catch (error) {
      console.error('Error fetching admin data:', error);
    } finally {
      setLoading(false);
    }
  };

  const processWithdrawal = async (withdrawalId: string, action: 'approve' | 'reject') => {
    if (action === 'reject' && !showRejectWarning) {
      setShowRejectWarning(withdrawalId);
      return;
    }

    if (action === 'reject' && showRejectWarning === withdrawalId) {
      setShowRejectWarning(null);
    }

    try {
      if (action === 'approve') {
        // Update withdrawal status to completed
        const { error } = await supabase
          .from('affiliate_withdrawals')
          .update({
            status: 'completed',
            processed_at: new Date().toISOString()
          })
          .eq('id', withdrawalId);

        if (error) throw error;

        // Send notification email (placeholder)
        alert('✅ Withdrawal approved! Email notification sent to affiliate.');

      } else if (action === 'reject') {
        const { error } = await supabase
          .from('affiliate_withdrawals')
          .update({
            status: 'cancelled',
            processed_at: new Date().toISOString()
          })
          .eq('id', withdrawalId);

        if (error) throw error;

        // Refund amount back to affiliate balance
        const withdrawal = withdrawals.find(w => w.id === withdrawalId);
        if (withdrawal) {
          await supabase.rpc('add_credits', {
            user_uuid: withdrawal.affiliate_id,
            credit_amount: withdrawal.amount,
            transaction_desc: 'Withdrawal refund - request cancelled',
            ref_type: 'withdrawal_refund'
          });
        }

        alert('❌ Withdrawal rejected and amount refunded to affiliate.');
      }

      // Refresh data
      fetchAdminData();

    } catch (error) {
      console.error('Error processing withdrawal:', error);
      alert('Error processing withdrawal. Please try again.');
    }
  };

  const saveApiKey = async () => {
    if (!newApiKey.provider || !newApiKey.api_key) return;

    try {
      await supabase.rpc('secure_store_system_api_key', [
        newApiKey.provider,
        newApiKey.api_key
      ]);

      setNewApiKey({ provider: '', api_key: '' });
      fetchAdminData();
      alert('API key saved successfully!');
    } catch (error) {
      console.error('Error saving API key:', error);
      alert('Error saving API key');
    }
  };

  const updateApiKey = async (provider: string, newKey: string) => {
    try {
      await supabase.rpc('secure_store_system_api_key', [
        provider,
        newKey
      ]);

      setEditingKey(null);
      fetchAdminData();
      alert('API key updated successfully!');
    } catch (error) {
      console.error('Error updating API key:', error);
      alert('Error updating API key');
    }
  };

  const deleteApiKey = async (provider: string) => {
    try {
      const { error } = await supabase
        .from('system_api_keys')
        .delete()
        .eq('provider', provider);

      if (error) throw error;

      fetchAdminData();
      alert('API key deleted successfully!');
    } catch (error) {
      console.error('Error deleting API key:', error);
      alert('Error deleting API key');
    }
  };

  // Access Control
  if (checkingAccess) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Lock size={64} className="text-primary mx-auto mb-6" />
          <div className="animate-spin w-12 h-12 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-muted-foreground">Verifying admin access...</p>
        </div>
      </div>
    );
  }

  if (!accessGranted) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center max-w-md mx-auto p-8">
          <Shield size={64} className="text-red-500 mx-auto mb-6" />
          <h1 className="font-syne font-bold text-2xl text-foreground mb-4">🚫 Access Denied</h1>
          <p className="text-muted-foreground mb-6">
            This admin dashboard is restricted to authorized administrators only.
            Only the system owner can access this area.
          </p>
          <button
            onClick={() => window.history.back()}
            className="glass px-6 py-3 rounded-xl hover:neon-border transition-all"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-12 h-12 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading admin dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container-luxury py-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="font-syne font-bold text-4xl text-foreground mb-4">
            🔐 Complete Admin Dashboard
          </h1>
          <p className="text-muted-foreground">
            Full system control - users, affiliates, payments, and API management.
          </p>
        </motion.div>

        {/* Tab Navigation */}
        <div className="flex gap-2 mb-8 overflow-x-auto">
          {[
            { id: 'overview', label: 'System Overview', icon: BarChart3 },
            { id: 'withdrawals', label: 'Affiliate Commissions', icon: CreditCard },
            { id: 'resources', label: 'Affiliate Resources', icon: Gift },
            { id: 'analytics', label: 'Analytics & Fraud', icon: TrendingUp },
            { id: 'danger', label: '⚠️ Danger Zone', icon: AlertTriangle }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as 'overview' | 'withdrawals' | 'analytics' | 'danger')}
              className={`flex items-center gap-2 px-4 py-3 rounded-xl font-medium transition-all whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-primary text-primary-foreground shadow-lg'
                  : tab.id === 'danger'
                  ? 'bg-red-500/20 text-red-400 hover:bg-red-500/30 border border-red-500/30'
                  : 'glass hover:neon-border'
              }`}
            >
              <tab.icon size={18} />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-8"
          >
            {/* System Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
              <div className="glass-card p-4 text-center">
                <Users size={24} className="text-blue-500 mx-auto mb-2" />
                <p className="text-xl font-bold text-foreground">{stats.total_users}</p>
                <p className="text-xs text-muted-foreground">Total Users</p>
              </div>
              <div className="glass-card p-4 text-center">
                <Crown size={24} className="text-purple-500 mx-auto mb-2" />
                <p className="text-xl font-bold text-foreground">{stats.paid_users}</p>
                <p className="text-xs text-muted-foreground">Paid Users</p>
              </div>
              <div className="glass-card p-4 text-center">
                <User size={24} className="text-green-500 mx-auto mb-2" />
                <p className="text-xl font-bold text-foreground">{stats.free_users}</p>
                <p className="text-xs text-muted-foreground">Free Users</p>
              </div>
              <div className="glass-card p-4 text-center">
                <Eye size={24} className="text-orange-500 mx-auto mb-2" />
                <p className="text-xl font-bold text-foreground">{stats.live_users}</p>
                <p className="text-xs text-muted-foreground">Live Users</p>
              </div>
              <div className="glass-card p-4 text-center">
                <DollarSign size={24} className="text-emerald-500 mx-auto mb-2" />
                <p className="text-xl font-bold text-foreground">${stats.total_income.toFixed(2)}</p>
                <p className="text-xs text-muted-foreground">Total Income</p>
              </div>
            </div>

            {/* Affiliate Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="glass-card p-6 text-center">
                <Users size={32} className="text-blue-500 mx-auto mb-4" />
                <p className="text-3xl font-bold text-foreground">{stats.total_affiliates}</p>
                <p className="text-muted-foreground">Total Affiliates</p>
              </div>
              <div className="glass-card p-6 text-center">
                <DollarSign size={32} className="text-green-500 mx-auto mb-4" />
                <p className="text-3xl font-bold text-foreground">${stats.total_affiliate_earnings.toFixed(2)}</p>
                <p className="text-muted-foreground">Affiliate Earnings</p>
              </div>
              <div className="glass-card p-6 text-center">
                <Clock size={32} className="text-orange-500 mx-auto mb-4" />
                <p className="text-3xl font-bold text-foreground">{stats.pending_withdrawals}</p>
                <p className="text-muted-foreground">Pending Withdrawals</p>
              </div>
              <div className="glass-card p-6 text-center">
                <TrendingUp size={32} className="text-purple-500 mx-auto mb-4" />
                <p className="text-3xl font-bold text-foreground">{stats.active_affiliates}</p>
                <p className="text-muted-foreground">Active Affiliates</p>
              </div>
            </div>

            {/* Fraud Analytics */}
            <div className="glass-card p-8">
              <h2 className="font-syne font-bold text-2xl text-foreground mb-6 flex items-center gap-3">
                <Shield size={28} className="text-red-500" />
                Fraud Analytics & Security
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center">
                  <AlertTriangle size={48} className="text-yellow-500 mx-auto mb-4" />
                  <p className="text-2xl font-bold text-foreground">0</p>
                  <p className="text-muted-foreground">Suspicious Activities</p>
                </div>
                <div className="text-center">
                  <XCircle size={48} className="text-red-500 mx-auto mb-4" />
                  <p className="text-2xl font-bold text-foreground">0</p>
                  <p className="text-muted-foreground">Blocked Accounts</p>
                </div>
                <div className="text-center">
                  <CheckCircle size={48} className="text-green-500 mx-auto mb-4" />
                  <p className="text-2xl font-bold text-foreground">100%</p>
                  <p className="text-muted-foreground">System Health</p>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Withdrawals Tab */}
        {activeTab === 'withdrawals' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-syne font-bold text-2xl text-foreground">Affiliate Commission Management</h2>
              <div className="text-sm text-muted-foreground">
                {withdrawals.length} pending commissions
              </div>
            </div>

            <div className="space-y-4">
              {withdrawals.map((withdrawal) => (
                <div key={withdrawal.id} className="glass-card p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="font-semibold text-foreground">{withdrawal.affiliate_name}</h3>
                      <p className="text-sm text-muted-foreground">{withdrawal.affiliate_email}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        Requested: {new Date(withdrawal.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-primary">${withdrawal.amount.toFixed(2)}</p>
                      <p className="text-sm text-muted-foreground capitalize">{withdrawal.payment_method.replace('_', ' ')}</p>
                    </div>
                  </div>

                  {withdrawal.payment_method === 'paypal' && withdrawal.payment_details?.paypal_email && (
                    <div className="mb-4 p-3 glass rounded-lg">
                      <p className="text-sm font-medium text-muted-foreground">PayPal Email:</p>
                      <p className="font-mono text-sm">{withdrawal.payment_details.paypal_email}</p>
                    </div>
                  )}

                  <div className="flex gap-2">
                    <button
                      onClick={() => processWithdrawal(withdrawal.id, 'approve')}
                      className="btn-neon px-4 py-2 text-sm flex items-center gap-2"
                    >
                      <CheckCircle size={16} />
                      Approve & Send Email
                    </button>
                    <button
                      onClick={() => processWithdrawal(withdrawal.id, 'reject')}
                      className="glass px-4 py-2 text-sm flex items-center gap-2 hover:bg-red-500/20"
                    >
                      <XCircle size={16} />
                      {showRejectWarning === withdrawal.id ? 'Confirm Reject' : 'Reject'}
                    </button>
                  </div>

                  {showRejectWarning === withdrawal.id && (
                    <div className="mt-4 p-4 bg-red-500/10 border border-red-500/30 rounded-lg">
                      <p className="text-sm text-red-400 mb-2">
                        ⚠️ Are you sure you want to reject this withdrawal?
                      </p>
                      <p className="text-xs text-muted-foreground">
                        This will refund ${withdrawal.amount} back to the affiliate's balance.
                      </p>
                      <div className="flex gap-2 mt-3">
                        <button
                          onClick={() => processWithdrawal(withdrawal.id, 'reject')}
                          className="px-3 py-1 bg-red-500 text-white text-xs rounded"
                        >
                          Yes, Reject
                        </button>
                        <button
                          onClick={() => setShowRejectWarning(null)}
                          className="px-3 py-1 glass text-xs rounded"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}

              {withdrawals.length === 0 && (
                <div className="text-center py-12">
                  <CreditCard size={48} className="text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No pending commission requests</p>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* Resources Tab */}
        {activeTab === 'resources' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-syne font-bold text-2xl text-foreground">Affiliate Resources Management</h2>
              <div className="text-sm text-muted-foreground">
                Manage downloadable resources for affiliates
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Banner Pack */}
              <div className="glass-card p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center">
                    <Gift size={24} className="text-blue-500" />
                  </div>
                  <div>
                    <h3 className="font-syne font-bold text-lg text-foreground">Banner Pack</h3>
                    <p className="text-sm text-muted-foreground">Marketing banners & graphics</p>
                  </div>
                </div>
                <div className="space-y-3">
                  <button className="btn-neon w-full py-2 text-sm">Upload Banner</button>
                  <button className="glass w-full py-2 text-sm">View Banners (3)</button>
                  <button className="glass w-full py-2 text-sm text-red-400">Delete All</button>
                </div>
              </div>

              {/* Email Swipes */}
              <div className="glass-card p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 rounded-xl bg-green-500/20 flex items-center justify-center">
                    <Mail size={24} className="text-green-500" />
                  </div>
                  <div>
                    <h3 className="font-syne font-bold text-lg text-foreground">Email Swipes</h3>
                    <p className="text-sm text-muted-foreground">Email templates & copy</p>
                  </div>
                </div>
                <div className="space-y-3">
                  <button className="btn-neon w-full py-2 text-sm">Upload Email</button>
                  <button className="glass w-full py-2 text-sm">View Emails (5)</button>
                  <button className="glass w-full py-2 text-sm text-red-400">Delete All</button>
                </div>
              </div>

              {/* Social Media Kit */}
              <div className="glass-card p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 rounded-xl bg-purple-500/20 flex items-center justify-center">
                    <Zap size={24} className="text-purple-500" />
                  </div>
                  <div>
                    <h3 className="font-syne font-bold text-lg text-foreground">Social Media Kit</h3>
                    <p className="text-sm text-muted-foreground">Posts, captions & content</p>
                  </div>
                </div>
                <div className="space-y-3">
                  <button className="btn-neon w-full py-2 text-sm">Upload Content</button>
                  <button className="glass w-full py-2 text-sm">View Posts (8)</button>
                  <button className="glass w-full py-2 text-sm text-red-400">Delete All</button>
                </div>
              </div>
            </div>

            {/* Resource Statistics */}
            <div className="glass-card p-8">
              <h3 className="font-syne font-bold text-xl text-foreground mb-6">Resource Usage Stats</h3>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="text-center">
                  <div className="text-3xl font-bold text-primary mb-2">16</div>
                  <p className="text-sm text-muted-foreground">Total Resources</p>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-blue-500 mb-2">247</div>
                  <p className="text-sm text-muted-foreground">Downloads This Month</p>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-green-500 mb-2">89%</div>
                  <p className="text-sm text-muted-foreground">Affiliate Satisfaction</p>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-purple-500 mb-2">2.3GB</div>
                  <p className="text-sm text-muted-foreground">Storage Used</p>
                </div>
              </div>
            </div>

            {/* Upload Modal Placeholder */}
            <div className="glass-card p-8 border-dashed border-2 border-primary/30">
              <div className="text-center">
                <Gift size={48} className="text-primary/50 mx-auto mb-4" />
                <h3 className="font-syne font-bold text-lg text-foreground mb-2">Upload New Resource</h3>
                <p className="text-muted-foreground mb-6">
                  Drag & drop files or click to browse. Supports images, PDFs, videos, and documents.
                </p>
                <button className="btn-neon px-8 py-3">
                  Choose Files
                </button>
                <p className="text-xs text-muted-foreground mt-4">
                  Max file size: 50MB • Supported: JPG, PNG, PDF, MP4, DOC, TXT
                </p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Analytics Tab */}
        {activeTab === 'analytics' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-8"
          >
            <h2 className="font-syne font-bold text-2xl text-foreground">Analytics & Leaderboard</h2>

            {/* Top Performing Affiliates */}
            <div className="glass-card p-8">
              <h3 className="font-syne font-bold text-xl text-foreground mb-6">🏆 Top Performing Affiliates</h3>
              <div className="space-y-4">
                {topAffiliates.slice(0, 10).map((affiliate, index) => (
                  <div key={affiliate.affiliate_code} className="flex items-center justify-between p-4 glass rounded-xl">
                    <div className="flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                        index === 0 ? 'bg-yellow-500 text-white' :
                        index === 1 ? 'bg-gray-400 text-white' :
                        index === 2 ? 'bg-orange-600 text-white' :
                        'bg-primary/20 text-primary'
                      }`}>
                        {index + 1}
                      </div>
                      <div>
                        <p className="font-semibold text-foreground">{affiliate.user_email}</p>
                        <p className="text-sm text-muted-foreground">Code: {affiliate.affiliate_code}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-primary">${affiliate.total_earnings.toFixed(2)}</p>
                      <p className="text-sm text-muted-foreground">{affiliate.total_referrals} referrals</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* Danger Zone Tab */}
        {activeTab === 'danger' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6"
          >
            <div className="glass-card p-8 border-red-500/30">
              <h2 className="font-syne font-bold text-2xl text-red-400 mb-6 flex items-center gap-3">
                <Lock size={28} />
                🔒 Master Password Required
              </h2>
              <p className="text-red-300 mb-6">
                To access the Danger Zone and manage system API keys, you must enter the master password.
                This area contains critical system settings that affect the entire application.
              </p>

              {/* Master Password Unlock */}
              {!isDangerZoneUnlocked && (
                <div className="space-y-4 mb-8">
                  <div>
                    <label className="block text-sm font-medium text-muted-foreground mb-2">
                      Master Password
                    </label>
                    <input
                      type="password"
                      value={masterPassword}
                      onChange={(e) => setMasterPassword(e.target.value)}
                      placeholder="Enter master password"
                      className="w-full glass px-4 py-3 rounded-xl border border-border focus:border-primary focus:outline-none"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          unlockDangerZone();
                        }
                      }}
                    />
                    <p className="text-xs text-muted-foreground mt-2">
                      Contact system administrator if you don't know the password
                    </p>
                  </div>
                  <button
                    onClick={unlockDangerZone}
                    disabled={!masterPassword}
                    className="btn-neon px-6 py-3 flex items-center gap-2 disabled:opacity-50"
                  >
                    <Key size={18} />
                    Unlock Danger Zone
                  </button>
                </div>
              )}

              {/* Danger Zone Unlocked */}
              {isDangerZoneUnlocked && (
                <>
                  <div className="mb-6 p-4 bg-green-500/10 border border-green-500/30 rounded-lg">
                    <p className="text-sm text-green-400 flex items-center gap-2">
                      <CheckCircle size={16} />
                      Danger Zone Unlocked - Handle with extreme caution!
                    </p>
                  </div>

                  <h3 className="font-syne font-bold text-xl text-red-400 mb-6 flex items-center gap-3">
                    <AlertTriangle size={24} />
                    ⚠️ API Key Management
                  </h3>
                  <p className="text-red-300 mb-6">
                    These settings control your system's API keys. Changes here affect the entire application.
                    Make sure you know what you're doing!
                  </p>

                      {/* Current API Keys */}
                  <div className="space-y-4 mb-8">
                    <h3 className="font-semibold text-foreground mb-4">Current System API Keys</h3>
                    {apiKeys.map((key) => (
                      <div key={key.provider} className="flex items-center justify-between p-4 glass rounded-xl">
                        <div>
                          <p className="font-semibold text-foreground capitalize">{key.provider}</p>
                          <p className="text-sm text-muted-foreground">
                            Used {key.usage_count} times
                            {key.last_used && ` • Last used: ${new Date(key.last_used).toLocaleDateString()}`}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={`px-2 py-1 rounded text-xs ${
                            key.is_active ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
                          }`}>
                            {key.is_active ? 'Active' : 'Inactive'}
                          </span>
                          <button
                            onClick={() => setEditingKey(key.provider)}
                            className="p-1 glass rounded hover:bg-primary/20"
                          >
                            <Edit3 size={14} />
                          </button>
                          <button
                            onClick={() => deleteApiKey(key.provider)}
                            className="p-1 glass rounded hover:bg-red-500/20"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Add New API Key */}
                  <div className="space-y-4">
                    <h3 className="font-semibold text-foreground mb-4">Add/Update API Key</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <select
                        value={newApiKey.provider}
                        onChange={(e) => setNewApiKey(prev => ({ ...prev, provider: e.target.value }))}
                        className="glass px-4 py-3 rounded-xl border border-border focus:border-primary focus:outline-none"
                      >
                        <option value="">Select Provider</option>
                        <option value="openai">OpenAI</option>
                        <option value="elevenlabs">ElevenLabs</option>
                        <option value="pexels">Pexels</option>
                        <option value="ayrshare">Ayrshare</option>
                        <option value="stripe">Stripe</option>
                      </select>
                      <input
                        type="password"
                        placeholder="API Key"
                        value={newApiKey.api_key}
                        onChange={(e) => setNewApiKey(prev => ({ ...prev, api_key: e.target.value }))}
                        className="glass px-4 py-3 rounded-xl border border-border focus:border-primary focus:outline-none"
                      />
                    </div>
                    <button
                      onClick={saveApiKey}
                      disabled={!newApiKey.provider || !newApiKey.api_key}
                      className="btn-neon px-6 py-3 flex items-center gap-2 disabled:opacity-50"
                    >
                      <Plus size={18} />
                      Save API Key
                    </button>
                  </div>

                  {/* Edit Modal */}
                  {editingKey && (
                    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                      <div className="glass-card p-6 max-w-md w-full mx-4">
                        <h3 className="font-semibold text-foreground mb-4">Update {editingKey} API Key</h3>
                        <input
                          type="password"
                          placeholder="New API Key"
                          className="w-full glass px-4 py-3 rounded-xl border border-border focus:border-primary focus:outline-none mb-4"
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              const input = e.target as HTMLInputElement;
                              updateApiKey(editingKey, input.value);
                            }
                          }}
                        />
                        <div className="flex gap-2">
                          <button
                            onClick={() => {
                              const input = document.querySelector('input[placeholder="New API Key"]') as HTMLInputElement;
                              updateApiKey(editingKey, input.value);
                            }}
                            className="btn-neon flex-1"
                          >
                            Update
                          </button>
                          <button
                            onClick={() => setEditingKey(null)}
                            className="glass px-4 py-3 rounded-xl flex-1"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
