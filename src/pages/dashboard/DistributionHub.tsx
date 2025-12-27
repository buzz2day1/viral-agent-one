import { motion } from 'framer-motion';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Share2,
  Check,
  Clock,
  ExternalLink,
  Loader2,
  Plus,
  RefreshCw,
} from 'lucide-react';
import { postsApi, contentApi } from '@/lib/api';
import { toast } from 'sonner';

const platforms = [
  { name: 'tiktok', label: 'TikTok', connected: true, icon: '📱' },
  { name: 'youtube', label: 'YouTube', connected: true, icon: '▶️' },
  { name: 'instagram', label: 'Instagram', connected: true, icon: '📸' },
  { name: 'twitter', label: 'X/Twitter', connected: true, icon: '🐦' },
  { name: 'linkedin', label: 'LinkedIn', connected: false, icon: '💼' },
];

const DistributionHub = () => {
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([]);
  const [publishContent, setPublishContent] = useState('');
  const [contentId, setContentId] = useState<string>('');

  const queryClient = useQueryClient();

  // Fetch posts stats
  const { data: posts, isLoading: postsLoading } = useQuery({
    queryKey: ['posts'],
    queryFn: () => postsApi.getPosts(),
  });

  // Fetch user's content for selection
  const { data: content } = useQuery({
    queryKey: ['content'],
    queryFn: () => contentApi.getContent(),
  });

  // Generate mock posts mutation
  const generatePostsMutation = useMutation({
    mutationFn: postsApi.generateMockPosts,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['posts'] });
      toast.success('Mock posts generated successfully');
    },
    onError: () => {
      toast.error('Failed to generate posts');
    },
  });

  // Publish post mutation
  const publishMutation = useMutation({
    mutationFn: (data: { platform: string; contentId?: string; content: string }) =>
      postsApi.publishPost(data.platform, data.contentId, data.content),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['posts'] });
      toast.success(data.message);
      // Remove from selected platforms
      setSelectedPlatforms(prev => prev.filter(p => p !== variables.platform));
    },
    onError: () => {
      toast.error('Failed to publish post');
    },
  });

  const togglePlatform = (platformName: string) => {
    setSelectedPlatforms(prev =>
      prev.includes(platformName)
        ? prev.filter(p => p !== platformName)
        : [...prev, platformName]
    );
  };

  const handlePublishToAll = () => {
    if (!publishContent.trim()) {
      toast.error('Please enter content to publish');
      return;
    }

    selectedPlatforms.forEach(platform => {
      publishMutation.mutate({
        platform,
        contentId: contentId || undefined,
        content: publishContent,
      });
    });
  };

  const getPlatformStats = (platformName: string) => {
    if (!posts) return 0;
    return posts.filter(post => post.platform === platformName).length;
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-8"
    >
      {/* Page Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row md:items-center md:justify-between gap-4"
      >
        <div>
          <h1 className="font-syne font-bold text-2xl md:text-3xl text-foreground mb-2">
            Distribution Hub
          </h1>
          <p className="text-muted-foreground">
            One-click multi-platform publishing
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => generatePostsMutation.mutate()}
            disabled={generatePostsMutation.isPending}
            className="btn-glass py-2 px-4 flex items-center gap-2"
          >
            {generatePostsMutation.isPending ? (
              <Loader2 size={18} className="animate-spin" />
            ) : (
              <RefreshCw size={18} />
            )}
            <span>Generate Data</span>
          </button>
          <button className="btn-neon py-2 px-4 flex items-center gap-2">
            <Plus size={18} />
            <span>Schedule Post</span>
          </button>
        </div>
      </motion.div>

      {/* Platform Grid */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
      >
        {platforms.map((platform, i) => (
          <motion.div
            key={platform.name}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className={`glass-card p-6 ${platform.connected ? 'hover:neon-border' : ''} transition-all duration-500 cursor-pointer ${
              selectedPlatforms.includes(platform.name) ? 'neon-border bg-primary/5' : ''
            }`}
            onClick={() => platform.connected && togglePlatform(platform.name)}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <span className="text-2xl">{platform.icon}</span>
                <span className="font-syne font-semibold text-foreground">{platform.label}</span>
              </div>
              {platform.connected ? (
                <div className="flex items-center gap-2">
                  {selectedPlatforms.includes(platform.name) && (
                    <div className="w-4 h-4 rounded-full bg-primary animate-pulse" />
                  )}
                  <span className="flex items-center gap-1 text-xs text-primary">
                    <Check size={14} />
                    Connected
                  </span>
                </div>
              ) : (
                <button className="btn-glass py-1 px-3 text-xs">Connect</button>
              )}
            </div>
            <p className="text-2xl font-syne font-bold text-foreground">
              {postsLoading ? '...' : getPlatformStats(platform.name)}
            </p>
            <p className="text-sm text-muted-foreground">posts published</p>
          </motion.div>
        ))}
      </motion.div>

      {/* Quick Publish */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="glass-card p-6 neon-border"
      >
        <h3 className="font-syne font-semibold text-lg text-foreground mb-4 flex items-center gap-2">
          <Share2 size={20} className="text-primary" /> Quick Publish
        </h3>

        {/* Content Selection */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-foreground mb-2">
            Select Content (Optional)
          </label>
          <select
            value={contentId}
            onChange={(e) => {
              setContentId(e.target.value);
              const selectedContent = content?.find(c => c.id === e.target.value);
              if (selectedContent) {
                setPublishContent(selectedContent.content);
              }
            }}
            className="w-full glass py-3 px-4 rounded-xl border border-border focus:border-primary bg-transparent text-foreground"
          >
            <option value="">Choose from your content library...</option>
            {content?.map((item) => (
              <option key={item.id} value={item.id}>
                {item.title || `${item.type} - ${item.content.substring(0, 50)}...`}
              </option>
            ))}
          </select>
        </div>

        {/* Content Input */}
        <div className="mb-4">
          <textarea
            value={publishContent}
            onChange={(e) => setPublishContent(e.target.value)}
            placeholder="Paste content or select from library..."
            rows={4}
            className="w-full glass py-3 px-4 rounded-xl border border-border focus:border-primary bg-transparent text-foreground placeholder:text-muted-foreground resize-none"
          />
        </div>

        {/* Publish Controls */}
        <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
          <div className="text-sm text-muted-foreground">
            {selectedPlatforms.length > 0 ? (
              <span>
                Publishing to: <span className="text-primary font-medium">
                  {selectedPlatforms.map(p => platforms.find(pl => pl.name === p)?.label).join(', ')}
                </span>
              </span>
            ) : (
              'Select platforms above to publish'
            )}
          </div>
          <button
            onClick={handlePublishToAll}
            disabled={selectedPlatforms.length === 0 || !publishContent.trim() || publishMutation.isPending}
            className="btn-neon py-3 px-8 flex items-center gap-2 disabled:opacity-50"
          >
            {publishMutation.isPending ? (
              <Loader2 size={18} className="animate-spin" />
            ) : (
              <Share2 size={18} />
            )}
            <span>
              {publishMutation.isPending ? 'Publishing...' : `Publish to ${selectedPlatforms.length} Platform${selectedPlatforms.length !== 1 ? 's' : ''}`}
            </span>
          </button>
        </div>
      </motion.div>

      {/* Recent Posts */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="glass-card p-6"
      >
        <h3 className="font-syne font-semibold text-lg text-foreground mb-4">
          Recent Posts
        </h3>
        <div className="space-y-4">
          {postsLoading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="glass p-4 rounded-xl animate-pulse">
                <div className="h-4 bg-muted/30 rounded mb-2" />
                <div className="h-3 bg-muted/20 rounded w-1/2" />
              </div>
            ))
          ) : posts && posts.length > 0 ? (
            posts.slice(0, 5).map((post, i) => (
              <motion.div
                key={post.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 + i * 0.1 }}
                className="glass p-4 rounded-xl hover:border-primary/30 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-lg">
                      {platforms.find(p => p.name === post.platform)?.icon || '📄'}
                    </span>
                    <div>
                      <p className="font-medium text-foreground">
                        {post.title || 'Untitled Post'}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {platforms.find(p => p.name === post.platform)?.label} • {post.status} • {new Date(post.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <ExternalLink size={14} />
                      {post.reach?.toLocaleString() || 0} reach
                    </span>
                    <span className="flex items-center gap-1">
                      <Check size={14} />
                      {post.likes || 0} likes
                    </span>
                  </div>
                </div>
              </motion.div>
            ))
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <Share2 size={48} className="mx-auto mb-4 opacity-30" />
              <p>No posts published yet</p>
              <p className="text-sm mt-2">Create and publish your first post above</p>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
};

export default DistributionHub;
