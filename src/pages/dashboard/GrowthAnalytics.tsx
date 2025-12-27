import { motion } from 'framer-motion';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  TrendingUp,
  Users,
  Eye,
  MessageSquare,
  BarChart3,
  Calendar,
  RefreshCw,
  Loader2,
} from 'lucide-react';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { analyticsApi } from '@/lib/api';
import { toast } from 'sonner';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

const GrowthAnalytics = () => {
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d'>('30d');
  const queryClient = useQueryClient();

  const days = timeRange === '7d' ? 7 : timeRange === '30d' ? 30 : 90;

  // Fetch analytics data
  const { data: analytics, isLoading: analyticsLoading } = useQuery({
    queryKey: ['analytics', days],
    queryFn: () => analyticsApi.getDashboardAnalytics(days),
  });

  // Generate mock analytics mutation
  const generateAnalyticsMutation = useMutation({
    mutationFn: () => analyticsApi.generateMockAnalytics(days),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['analytics'] });
      toast.success('Analytics data generated successfully');
    },
    onError: () => {
      toast.error('Failed to generate analytics');
    },
  });

  // Prepare chart data
  const chartData = analytics ? analytics.reach.map((reachItem, index) => ({
    date: new Date(reachItem.event_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    reach: reachItem.value,
    leads: analytics.leads[index]?.value || 0,
    engagement: analytics.engagement[index]?.value || 0,
  })) : [];

  // Calculate totals
  const totals = {
    reach: analytics?.reach.reduce((sum, item) => sum + item.value, 0) || 0,
    leads: analytics?.leads.reduce((sum, item) => sum + item.value, 0) || 0,
    engagement: analytics?.engagement.reduce((sum, item) => sum + item.value, 0) || 0,
  };

  const CustomTooltip = ({ active, payload, label }: {
    active?: boolean;
    payload?: Array<{
      name: string;
      value: number;
      color: string;
    }>;
    label?: string;
  }) => {
    if (active && payload && payload.length) {
      return (
        <div className="glass-card p-4 border border-primary/20 neon-border">
          <p className="text-foreground font-medium">{`Date: ${label}`}</p>
          {payload.map((entry, index) => (
            <p key={index} style={{ color: entry.color }} className="text-sm">
              {`${entry.name}: ${entry.value?.toLocaleString()}`}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-8"
    >
      {/* Page Header */}
      <motion.div variants={itemVariants} className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="font-syne font-bold text-2xl md:text-3xl text-foreground mb-2">
            Growth Analytics
          </h1>
          <p className="text-muted-foreground">
            TradingView-style performance tracking with real-time metrics
          </p>
        </div>
        <div className="flex items-center gap-3">
          {/* Time Range Selector */}
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value as '7d' | '30d' | '90d')}
            className="btn-glass py-2 px-4 bg-transparent"
          >
            <option value="7d">7 Days</option>
            <option value="30d">30 Days</option>
            <option value="90d">90 Days</option>
          </select>
          <button
            onClick={() => generateAnalyticsMutation.mutate()}
            disabled={generateAnalyticsMutation.isPending}
            className="btn-neon py-2 px-4 flex items-center gap-2"
          >
            {generateAnalyticsMutation.isPending ? (
              <Loader2 size={18} className="animate-spin" />
            ) : (
              <RefreshCw size={18} />
            )}
            <span>Generate Data</span>
          </button>
        </div>
      </motion.div>

      {/* Key Metrics */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        {[
          {
            label: 'Total Reach',
            value: totals.reach.toLocaleString(),
            change: '+12.5%',
            icon: Eye,
            color: 'text-primary'
          },
          {
            label: 'New Leads',
            value: totals.leads.toLocaleString(),
            change: '+8.3%',
            icon: Users,
            color: 'text-blue-400'
          },
          {
            label: 'Engagement',
            value: totals.engagement.toLocaleString(),
            change: '+15.7%',
            icon: MessageSquare,
            color: 'text-green-400'
          },
        ].map((metric, index) => (
          <motion.div
            key={metric.label}
            variants={itemVariants}
            whileHover={{ scale: 1.02, y: -5 }}
            className="glass-card p-6 group hover:neon-border transition-all duration-500"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                <metric.icon size={24} className={metric.color} />
              </div>
              <div>
                <p className="text-2xl font-syne font-bold text-foreground">{metric.value}</p>
                <p className="text-sm text-muted-foreground">{metric.label}</p>
                <p className="text-xs text-primary mt-1">{metric.change}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </motion.div>

      {/* Main Chart */}
      <motion.div variants={itemVariants} className="glass-card p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="font-syne font-semibold text-lg text-foreground flex items-center gap-2">
              <BarChart3 size={20} className="text-primary" />
              Performance Overview
            </h3>
            <p className="text-sm text-muted-foreground">Reach, leads, and engagement trends</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-primary" />
              <span className="text-sm text-muted-foreground">Reach</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-blue-400" />
              <span className="text-sm text-muted-foreground">Leads</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-green-400" />
              <span className="text-sm text-muted-foreground">Engagement</span>
            </div>
          </div>
        </div>

        <div className="h-[400px] w-full">
          {analyticsLoading ? (
            <div className="h-full flex items-center justify-center">
              <div className="flex items-center gap-2">
                <Loader2 size={24} className="animate-spin text-primary" />
                <span className="text-muted-foreground">Loading analytics...</span>
              </div>
            </div>
          ) : chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="reachGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#39FF14" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#39FF14" stopOpacity={0.1} />
                  </linearGradient>
                  <linearGradient id="leadsGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0.1} />
                  </linearGradient>
                  <linearGradient id="engagementGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0.1} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis
                  dataKey="date"
                  stroke="rgba(255,255,255,0.3)"
                  fontSize={12}
                  tick={{ fill: 'rgba(255,255,255,0.6)' }}
                />
                <YAxis
                  stroke="rgba(255,255,255,0.3)"
                  fontSize={12}
                  tick={{ fill: 'rgba(255,255,255,0.6)' }}
                />
                <Tooltip content={<CustomTooltip />} />
                <Area
                  type="monotone"
                  dataKey="reach"
                  stroke="#39FF14"
                  strokeWidth={3}
                  fill="url(#reachGradient)"
                  name="Reach"
                />
                <Area
                  type="monotone"
                  dataKey="leads"
                  stroke="#3B82F6"
                  strokeWidth={3}
                  fill="url(#leadsGradient)"
                  name="Leads"
                />
                <Area
                  type="monotone"
                  dataKey="engagement"
                  stroke="#10B981"
                  strokeWidth={3}
                  fill="url(#engagementGradient)"
                  name="Engagement"
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-muted-foreground">
              <BarChart3 size={48} className="mb-4 opacity-30" />
              <p>No analytics data available</p>
              <p className="text-sm mt-2">Generate sample data to see your growth trends</p>
            </div>
          )}
        </div>
      </motion.div>

      {/* Detailed Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Platform Performance */}
        <motion.div variants={itemVariants} className="glass-card p-6">
          <h3 className="font-syne font-semibold text-lg text-foreground mb-4 flex items-center gap-2">
            <TrendingUp size={20} className="text-primary" />
            Platform Performance
          </h3>
          <div className="space-y-4">
            {[
              { platform: 'TikTok', reach: '45.2K', growth: '+23%', color: 'bg-pink-500' },
              { platform: 'Instagram', reach: '32.1K', growth: '+18%', color: 'bg-purple-500' },
              { platform: 'YouTube', reach: '28.7K', growth: '+31%', color: 'bg-red-500' },
              { platform: 'Twitter', reach: '15.3K', growth: '+12%', color: 'bg-blue-500' },
            ].map((platform, index) => (
              <motion.div
                key={platform.platform}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 * index }}
                className="flex items-center justify-between p-3 glass rounded-xl"
              >
                <div className="flex items-center gap-3">
                  <div className={`w-3 h-3 rounded-full ${platform.color}`} />
                  <span className="font-medium text-foreground">{platform.platform}</span>
                </div>
                <div className="text-right">
                  <p className="font-bold text-foreground">{platform.reach}</p>
                  <p className="text-sm text-primary">{platform.growth}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Growth Insights */}
        <motion.div variants={itemVariants} className="glass-card p-6">
          <h3 className="font-syne font-semibold text-lg text-foreground mb-4 flex items-center gap-2">
            <Calendar size={20} className="text-primary" />
            Growth Insights
          </h3>
          <div className="space-y-4">
            {[
              { insight: 'Best performing day: Thursdays', value: '+35% engagement', type: 'positive' },
              { insight: 'Peak posting time: 7-9 PM EST', value: '2.3x more reach', type: 'positive' },
              { insight: 'Video content outperforms images', value: '+67% conversion', type: 'positive' },
              { insight: 'Consider increasing LinkedIn activity', value: '23% below average', type: 'warning' },
            ].map((item, index) => (
              <motion.div
                key={item.insight}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 * index }}
                className="p-3 glass rounded-xl"
              >
                <p className="text-sm font-medium text-foreground mb-1">{item.insight}</p>
                <p className={`text-xs ${
                  item.type === 'positive' ? 'text-primary' :
                  item.type === 'warning' ? 'text-yellow-400' : 'text-muted-foreground'
                }`}>
                  {item.value}
                </p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default GrowthAnalytics;
