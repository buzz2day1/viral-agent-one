import { useState } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, Flame, Clock, ExternalLink, Filter, RefreshCw, Loader2 } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { trendsApi } from '@/lib/api';
import { useNavigate } from 'react-router-dom';

const TrendRadar = () => {
  const [selectedPlatform, setSelectedPlatform] = useState<string>('');
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // Fetch trends
  const { data: trends, isLoading: trendsLoading, error: trendsError } = useQuery({
    queryKey: ['trends', selectedPlatform],
    queryFn: () => trendsApi.getTrends(selectedPlatform ? { platform: selectedPlatform } : undefined),
  });

  // Scan trends mutation
  const scanMutation = useMutation({
    mutationFn: (platforms: string[]) => trendsApi.scanTrends(platforms),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trends'] });
    },
  });

  const handleScan = () => {
    const platforms = ['tiktok', 'twitter', 'youtube', 'instagram'];
    scanMutation.mutate(platforms);
  };

  const getStatusColor = (score: number) => {
    if (score >= 90) return 'bg-primary/20 text-primary';
    if (score >= 75) return 'bg-yellow-500/20 text-yellow-500';
    return 'bg-muted text-muted-foreground';
  };

  const getStatusText = (score: number) => {
    if (score >= 90) return 'Exploding';
    if (score >= 75) return 'Peak';
    if (score >= 60) return 'Rising';
    return 'Stable';
  };
  return (
    <div className="space-y-8">
      {/* Page Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex flex-col md:flex-row md:items-center md:justify-between gap-4"
      >
        <div>
          <h1 className="font-syne font-bold text-2xl md:text-3xl text-foreground mb-2">
            Trend Radar
          </h1>
          <p className="text-muted-foreground">
            Real-time viral opportunity detection across all platforms.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={selectedPlatform}
            onChange={(e) => setSelectedPlatform(e.target.value)}
            className="btn-glass py-2 px-4 bg-transparent"
          >
            <option value="">All Platforms</option>
            <option value="tiktok">TikTok</option>
            <option value="twitter">Twitter</option>
            <option value="youtube">YouTube</option>
            <option value="instagram">Instagram</option>
          </select>
          <button
            onClick={handleScan}
            disabled={scanMutation.isPending}
            className="btn-neon py-2 px-4 flex items-center gap-2 disabled:opacity-50"
          >
            {scanMutation.isPending ? (
              <Loader2 size={18} className="animate-spin" />
            ) : (
              <RefreshCw size={18} />
            )}
            <span>{scanMutation.isPending ? 'Scanning...' : 'Scan Now'}</span>
          </button>
        </div>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        {[
          { label: 'Active Trends', value: '247', icon: TrendingUp },
          { label: 'Hot Topics', value: '34', icon: Flame },
          { label: 'Last Scan', value: '2 min ago', icon: Clock },
        ].map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
            className="glass-card p-6"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                <stat.icon size={24} className="text-primary" />
              </div>
              <div>
                <p className="text-2xl font-syne font-bold text-foreground">{stat.value}</p>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Trends Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
        className="glass-card overflow-hidden"
      >
        <div className="p-6 border-b border-border">
          <h3 className="font-syne font-semibold text-lg text-foreground">
            Trending Now
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-4 px-6 text-sm font-medium text-muted-foreground">Topic</th>
                <th className="text-left py-4 px-6 text-sm font-medium text-muted-foreground">Platform</th>
                <th className="text-left py-4 px-6 text-sm font-medium text-muted-foreground">Growth</th>
                <th className="text-left py-4 px-6 text-sm font-medium text-muted-foreground">Posts</th>
                <th className="text-left py-4 px-6 text-sm font-medium text-muted-foreground">Status</th>
                <th className="text-left py-4 px-6 text-sm font-medium text-muted-foreground">Action</th>
              </tr>
            </thead>
            <tbody>
              {trendsLoading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <Loader2 size={20} className="animate-spin text-primary" />
                      <span className="text-muted-foreground">Scanning trends...</span>
                    </div>
                  </td>
                </tr>
              ) : trendsError ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center">
                    <div className="text-red-400">
                      <p>Failed to load trends</p>
                      <button
                        onClick={() => window.location.reload()}
                        className="text-sm text-primary hover:underline mt-2"
                      >
                        Try again
                      </button>
                    </div>
                  </td>
                </tr>
              ) : trends && trends.length > 0 ? (
                trends.map((trend, index) => (
                  <motion.tr
                    key={trend.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.4 + index * 0.05 }}
                    className="border-b border-border/50 hover:bg-muted/20 transition-colors"
                  >
                    <td className="py-4 px-6">
                      <div>
                        <p className="font-medium text-foreground">{trend.topic}</p>
                        <p className="text-xs text-muted-foreground">{trend.category}</p>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <span className="glass px-3 py-1 rounded-full text-xs font-medium text-foreground capitalize">
                        {trend.platform}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <span className="text-primary font-semibold">
                        +{trend.engagement_velocity?.toFixed(1) || '0'}%
                      </span>
                    </td>
                    <td className="py-4 px-6 text-muted-foreground">
                      {trend.post_count?.toLocaleString() || '0'}
                    </td>
                    <td className="py-4 px-6">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(trend.viral_score)}`}>
                        {getStatusText(trend.viral_score)}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <button
                        onClick={() => navigate(`/dashboard/content?trend=${trend.id}`)}
                        className="text-primary hover:text-primary/80 transition-colors flex items-center gap-1"
                      >
                        <span className="text-sm">Create</span>
                        <ExternalLink size={14} />
                      </button>
                    </td>
                  </motion.tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="py-12 text-center">
                    <div className="text-muted-foreground">
                      <p>No trends found</p>
                      <button
                        onClick={handleScan}
                        className="text-primary hover:underline mt-2"
                        disabled={scanMutation.isPending}
                      >
                        {scanMutation.isPending ? 'Scanning...' : 'Scan for trends'}
                      </button>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
};

export default TrendRadar;
