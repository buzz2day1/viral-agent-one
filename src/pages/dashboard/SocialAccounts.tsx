import { motion } from 'framer-motion';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  CheckCircle,
  XCircle,
  Loader2,
  ExternalLink,
  Shield,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';
import { socialConnectionsApi } from '@/lib/api';
import { toast } from 'sonner';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

const platforms = [
  {
    id: 'tiktok',
    name: 'TikTok',
    icon: '📱',
    description: 'Connect your TikTok Business account for automated posting',
    apiType: 'TikTok API',
    color: 'from-pink-500 to-purple-500',
  },
  {
    id: 'instagram',
    name: 'Instagram',
    icon: '📸',
    description: 'Link your Instagram Business account for seamless publishing',
    apiType: 'Instagram Graph API',
    color: 'from-purple-500 to-pink-500',
  },
  {
    id: 'youtube',
    name: 'YouTube',
    icon: '▶️',
    description: 'Connect your YouTube channel for video content distribution',
    apiType: 'YouTube Data API',
    color: 'from-red-500 to-pink-500',
  },
  {
    id: 'twitter',
    name: 'X/Twitter',
    icon: '🐦',
    description: 'Link your Twitter account for automated social posting',
    apiType: 'Twitter API v2',
    color: 'from-blue-400 to-blue-600',
  },
  {
    id: 'linkedin',
    name: 'LinkedIn',
    icon: '💼',
    description: 'Connect your LinkedIn Page for professional content sharing',
    apiType: 'LinkedIn Marketing API',
    color: 'from-blue-600 to-blue-800',
  },
];

const SocialAccounts = () => {
  const queryClient = useQueryClient();

  // Fetch social connections
  const { data: connections, isLoading } = useQuery({
    queryKey: ['social-connections'],
    queryFn: socialConnectionsApi.getSocialConnections,
  });

  // Connect platform mutation
  const connectMutation = useMutation({
    mutationFn: (platformId: string) => socialConnectionsApi.updateSocialConnection(platformId, {
      status: 'connected',
      profile_data: { connected_at: new Date().toISOString() }
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['social-connections'] });
      toast.success('Account connected successfully!');
    },
    onError: () => {
      toast.error('Failed to connect account');
    },
  });

  // Disconnect platform mutation
  const disconnectMutation = useMutation({
    mutationFn: (platformId: string) => socialConnectionsApi.disconnectSocialAccount(platformId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['social-connections'] });
      toast.success('Account disconnected');
    },
    onError: () => {
      toast.error('Failed to disconnect account');
    },
  });

  const getConnectionStatus = (platformId: string) => {
    const connection = connections?.find(c => c.platform === platformId);
    return connection?.status || 'disconnected';
  };

  const getVerificationStatus = (platformId: string) => {
    const connection = connections?.find(c => c.platform === platformId);
    return connection?.verification_status || 'pending';
  };

  const handleConnect = (platformId: string) => {
    connectMutation.mutate(platformId);
  };

  const handleDisconnect = (platformId: string) => {
    disconnectMutation.mutate(platformId);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'connected':
        return <CheckCircle size={20} className="text-green-400" />;
      case 'connecting':
        return <Loader2 size={20} className="animate-spin text-blue-400" />;
      case 'error':
        return <XCircle size={20} className="text-red-400" />;
      default:
        return <AlertCircle size={20} className="text-gray-400" />;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'connected':
        return 'Connected';
      case 'connecting':
        return 'Connecting...';
      case 'error':
        return 'Connection Error';
      default:
        return 'Not Connected';
    }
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
            Social Accounts
          </h1>
          <p className="text-muted-foreground">
            Connect and manage your social media accounts for automated publishing
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 glass px-4 py-2">
            <Shield size={18} className="text-primary" />
            <span className="text-sm font-medium">
              {connections?.filter(c => c.status === 'connected').length || 0} Connected
            </span>
          </div>
        </div>
      </motion.div>

      {/* Connection Status Overview */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-card p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-green-500/10 flex items-center justify-center">
              <CheckCircle size={24} className="text-green-400" />
            </div>
            <div>
              <p className="text-2xl font-syne font-bold text-foreground">
                {connections?.filter(c => c.status === 'connected').length || 0}
              </p>
              <p className="text-sm text-muted-foreground">Active Connections</p>
            </div>
          </div>
        </div>

        <div className="glass-card p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-yellow-500/10 flex items-center justify-center">
              <AlertCircle size={24} className="text-yellow-400" />
            </div>
            <div>
              <p className="text-2xl font-syne font-bold text-foreground">
                {connections?.filter(c => c.verification_status === 'pending').length || 0}
              </p>
              <p className="text-sm text-muted-foreground">Pending Verification</p>
            </div>
          </div>
        </div>

        <div className="glass-card p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center">
              <RefreshCw size={24} className="text-blue-400" />
            </div>
            <div>
              <p className="text-2xl font-syne font-bold text-foreground">
                {platforms.length}
              </p>
              <p className="text-sm text-muted-foreground">Available Platforms</p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Platform Connection Cards */}
      <motion.div
        variants={itemVariants}
        className="grid grid-cols-1 lg:grid-cols-2 gap-6"
      >
        {platforms.map((platform, index) => {
          const connectionStatus = getConnectionStatus(platform.id);
          const verificationStatus = getVerificationStatus(platform.id);
          const isConnecting = connectMutation.isPending && connectMutation.variables === platform.id;

          return (
            <motion.div
              key={platform.id}
              variants={itemVariants}
              className={`glass-card p-6 hover:neon-border transition-all duration-500 ${
                connectionStatus === 'connected' ? 'border-green-500/30' : ''
              }`}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-4">
                  <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${platform.color} flex items-center justify-center text-2xl`}>
                    {platform.icon}
                  </div>
                  <div>
                    <h3 className="font-syne font-semibold text-lg text-foreground">
                      {platform.name}
                    </h3>
                    <p className="text-sm text-muted-foreground mb-2">
                      {platform.description}
                    </p>
                    <div className="flex items-center gap-2">
                      {getStatusIcon(isConnecting ? 'connecting' : connectionStatus)}
                      <span className="text-sm font-medium">
                        {isConnecting ? 'Connecting...' : getStatusText(connectionStatus)}
                      </span>
                    </div>
                  </div>
                </div>

                {connectionStatus === 'connected' && verificationStatus === 'verified' && (
                  <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-green-500/10 border border-green-500/20">
                    <CheckCircle size={12} className="text-green-400" />
                    <span className="text-xs text-green-400 font-medium">Verified</span>
                  </div>
                )}
              </div>

              <div className="mb-4">
                <p className="text-xs text-muted-foreground mb-1">API Integration</p>
                <p className="text-sm font-medium text-foreground">{platform.apiType}</p>
              </div>

              <div className="flex items-center justify-between">
                <div className="text-xs text-muted-foreground">
                  {connectionStatus === 'connected' ? 'Manage connection' : 'Setup required'}
                </div>

                <div className="flex items-center gap-2">
                  {connectionStatus === 'connected' ? (
                    <>
                      <button
                        onClick={() => window.open(`https://${platform.id}.com`, '_blank')}
                        className="btn-glass py-2 px-4 flex items-center gap-2"
                      >
                        <ExternalLink size={14} />
                        <span>View</span>
                      </button>
                      <button
                        onClick={() => handleDisconnect(platform.id)}
                        disabled={disconnectMutation.isPending}
                        className="btn-glass py-2 px-4 text-red-400 hover:text-red-300"
                      >
                        Disconnect
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={() => handleConnect(platform.id)}
                      disabled={isConnecting}
                      className="btn-neon py-2 px-6 flex items-center gap-2"
                    >
                      {isConnecting ? (
                        <Loader2 size={14} className="animate-spin" />
                      ) : (
                        <CheckCircle size={14} />
                      )}
                      <span>{isConnecting ? 'Connecting...' : 'Connect'}</span>
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}
      </motion.div>

      {/* Setup Instructions */}
      <motion.div variants={itemVariants} className="glass-card p-6">
        <h3 className="font-syne font-semibold text-lg text-foreground mb-4 flex items-center gap-2">
          <Shield size={20} className="text-primary" />
          Setup Instructions
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="font-medium text-foreground mb-3">For Business Accounts:</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-start gap-2">
                <CheckCircle size={14} className="text-green-400 mt-0.5 flex-shrink-0" />
                Create a Business account on the platform
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle size={14} className="text-green-400 mt-0.5 flex-shrink-0" />
                Enable API access in account settings
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle size={14} className="text-green-400 mt-0.5 flex-shrink-0" />
                Generate API tokens and webhooks
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle size={14} className="text-green-400 mt-0.5 flex-shrink-0" />
                Grant necessary permissions for posting
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-medium text-foreground mb-3">Security & Privacy:</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-start gap-2">
                <Shield size={14} className="text-blue-400 mt-0.5 flex-shrink-0" />
                Your API tokens are encrypted and secure
              </li>
              <li className="flex items-start gap-2">
                <Shield size={14} className="text-blue-400 mt-0.5 flex-shrink-0" />
                We only request minimum required permissions
              </li>
              <li className="flex items-start gap-2">
                <Shield size={14} className="text-blue-400 mt-0.5 flex-shrink-0" />
                You can revoke access at any time
              </li>
              <li className="flex items-start gap-2">
                <Shield size={14} className="text-blue-400 mt-0.5 flex-shrink-0" />
                All data transmission is encrypted
              </li>
            </ul>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default SocialAccounts;
