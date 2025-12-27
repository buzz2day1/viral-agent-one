import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  Key,
  Eye,
  EyeOff,
  Save,
  Trash2,
  AlertCircle,
  CheckCircle,
  Loader2,
  ExternalLink,
  Shield,
} from 'lucide-react';
import { apiKeysApi } from '@/lib/api';
import { toast } from 'sonner';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

const providers = [
  {
    id: 'openai',
    name: 'OpenAI',
    description: 'For AI script generation and content creation',
    placeholder: 'sk-...',
    docsUrl: 'https://platform.openai.com/api-keys',
    icon: '🤖',
  },
  {
    id: 'elevenlabs',
    name: 'ElevenLabs',
    description: 'For AI voiceover generation',
    placeholder: 'your_api_key',
    docsUrl: 'https://docs.elevenlabs.io/api-reference/authentication',
    icon: '🎤',
  },
  {
    id: 'pexels',
    name: 'Pexels',
    description: 'For stock video and image search',
    placeholder: 'your_api_key',
    docsUrl: 'https://www.pexels.com/api/',
    icon: '📸',
  },
  {
    id: 'ayrshare',
    name: 'Ayrshare',
    description: 'For social media posting automation',
    placeholder: 'your_api_key',
    docsUrl: 'https://docs.ayrshare.com/',
    icon: '📱',
  },
  {
    id: 'stripe',
    name: 'Stripe',
    description: 'For payment processing (future use)',
    placeholder: 'sk_test_...',
    docsUrl: 'https://stripe.com/docs/keys',
    icon: '💳',
  },
];

const ApiKeys = () => {
  const [visibleKeys, setVisibleKeys] = useState<Set<string>>(new Set());
  const [keyValues, setKeyValues] = useState<Record<string, string>>({});
  const queryClient = useQueryClient();

  // Fetch user's API keys
  const { data: userKeys, isLoading } = useQuery({
    queryKey: ['user-api-keys'],
    queryFn: apiKeysApi.getUserApiKeys,
  });

  // Save API key mutation
  const saveMutation = useMutation({
    mutationFn: ({ provider, apiKey }: { provider: string; apiKey: string }) =>
      apiKeysApi.saveApiKey(provider, apiKey),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-api-keys'] });
      toast.success('API key saved successfully');
    },
    onError: () => {
      toast.error('Failed to save API key');
    },
  });

  // Delete API key mutation
  const deleteMutation = useMutation({
    mutationFn: (provider: string) => apiKeysApi.deleteApiKey(provider),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-api-keys'] });
      toast.success('API key deleted');
    },
    onError: () => {
      toast.error('Failed to delete API key');
    },
  });

  const toggleKeyVisibility = (provider: string) => {
    setVisibleKeys(prev => {
      const newSet = new Set(prev);
      if (newSet.has(provider)) {
        newSet.delete(provider);
      } else {
        newSet.add(provider);
      }
      return newSet;
    });
  };

  const handleSaveKey = (provider: string) => {
    const apiKey = keyValues[provider]?.trim();
    if (!apiKey) {
      toast.error('Please enter an API key');
      return;
    }

    saveMutation.mutate({ provider, apiKey });
    setKeyValues(prev => ({ ...prev, [provider]: '' }));
  };

  const handleDeleteKey = (provider: string) => {
    if (confirm('Are you sure you want to delete this API key?')) {
      deleteMutation.mutate(provider);
    }
  };

  const getProviderStatus = (providerId: string) => {
    const userKey = userKeys?.find(k => k.provider === providerId);
    return userKey ? 'configured' : 'system';
  };

  const getMaskedKey = (key: string) => {
    if (key.length <= 8) return key;
    return key.substring(0, 4) + '•'.repeat(key.length - 8) + key.substring(key.length - 4);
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
            API Keys & Integrations
          </h1>
          <p className="text-muted-foreground">
            Connect your own API keys for enhanced features and unlimited usage
          </p>
        </div>
        <div className="flex items-center gap-2 glass px-4 py-2">
          <Shield size={18} className="text-primary" />
          <span className="text-sm font-medium">
            {userKeys?.length || 0} Keys Configured
          </span>
        </div>
      </motion.div>

      {/* Info Banner */}
      <motion.div variants={itemVariants} className="glass-card p-6 border-primary/20">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
            <AlertCircle size={24} className="text-primary" />
          </div>
          <div>
            <h3 className="font-syne font-semibold text-foreground mb-2">
              API Key Benefits
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-muted-foreground">
              <div>
                <p className="font-medium text-foreground mb-1">Your Keys vs System Keys:</p>
                <ul className="space-y-1">
                  <li>• Unlimited usage with your keys</li>
                  <li>• No credit costs for AI features</li>
                  <li>• Full control over your data</li>
                </ul>
              </div>
              <div>
                <p className="font-medium text-foreground mb-1">Security & Privacy:</p>
                <ul className="space-y-1">
                  <li>• Keys are encrypted and secure</li>
                  <li>• We never store keys unencrypted</li>
                  <li>• Delete keys anytime</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* API Keys Grid */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 gap-6">
        {providers.map((provider, index) => {
          const userKey = userKeys?.find(k => k.provider === provider.id);
          const status = getProviderStatus(provider.id);
          const isVisible = visibleKeys.has(provider.id);
          const keyValue = keyValues[provider.id] || '';

          return (
            <motion.div
              key={provider.id}
              variants={itemVariants}
              className="glass-card p-6 hover:neon-border transition-all duration-500"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center text-3xl">
                    {provider.icon}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-syne font-semibold text-lg text-foreground">
                        {provider.name}
                      </h3>
                      {status === 'configured' && (
                        <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-green-500/10 border border-green-500/20">
                          <CheckCircle size={12} className="text-green-400" />
                          <span className="text-xs text-green-400 font-medium">Configured</span>
                        </div>
                      )}
                      {status === 'system' && (
                        <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-blue-500/10 border border-blue-500/20">
                          <Shield size={12} className="text-blue-400" />
                          <span className="text-xs text-blue-400 font-medium">System Key</span>
                        </div>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">{provider.description}</p>
                  </div>
                </div>

                <a
                  href={provider.docsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-xs text-primary hover:underline"
                >
                  <span>API Docs</span>
                  <ExternalLink size={12} />
                </a>
              </div>

              {/* Key Management */}
              <div className="space-y-4">
                {userKey ? (
                  <div className="flex items-center gap-3 p-4 bg-muted/30 rounded-xl">
                    <Key size={18} className="text-muted-foreground" />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-foreground">
                        {isVisible ? userKey.api_key : getMaskedKey(userKey.api_key)}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Last used: {userKey.last_used ? new Date(userKey.last_used).toLocaleDateString() : 'Never'}
                        {userKey.usage_count > 0 && ` • Used ${userKey.usage_count} times`}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => toggleKeyVisibility(provider.id)}
                        className="p-2 glass rounded-lg text-muted-foreground hover:text-foreground transition-colors"
                      >
                        {isVisible ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                      <button
                        onClick={() => handleDeleteKey(provider.id)}
                        disabled={deleteMutation.isPending}
                        className="p-2 glass rounded-lg text-red-400 hover:text-red-300 transition-colors"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="flex gap-3">
                      <input
                        type={isVisible ? 'text' : 'password'}
                        value={keyValue}
                        onChange={(e) => setKeyValues(prev => ({ ...prev, [provider.id]: e.target.value }))}
                        placeholder={provider.placeholder}
                        className="flex-1 glass py-3 px-4 rounded-xl border border-border focus:border-primary bg-transparent text-foreground placeholder:text-muted-foreground"
                      />
                      <button
                        onClick={() => toggleKeyVisibility(provider.id)}
                        className="p-3 glass rounded-xl text-muted-foreground hover:text-foreground transition-colors"
                      >
                        {isVisible ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                      <button
                        onClick={() => handleSaveKey(provider.id)}
                        disabled={saveMutation.isPending || !keyValue.trim()}
                        className="btn-neon px-6 flex items-center gap-2 disabled:opacity-50"
                      >
                        {saveMutation.isPending ? (
                          <Loader2 size={18} className="animate-spin" />
                        ) : (
                          <Save size={18} />
                        )}
                        <span>Save</span>
                      </button>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      💡 Tip: Your API key is encrypted and stored securely. We only use it for your requests.
                    </p>
                  </div>
                )}
              </div>
            </motion.div>
          );
        })}
      </motion.div>

      {/* Usage Stats */}
      <motion.div variants={itemVariants} className="glass-card p-6">
        <h3 className="font-syne font-semibold text-lg text-foreground mb-4">
          API Usage & Credits
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="text-3xl font-syne font-bold text-primary mb-2">
              {userKeys?.length || 0}
            </div>
            <p className="text-sm text-muted-foreground">Custom API Keys</p>
            <p className="text-xs text-muted-foreground mt-1">
              Unlimited usage with your keys
            </p>
          </div>
          <div className="text-center">
            <div className="text-3xl font-syne font-bold text-green-400 mb-2">
              {providers.length - (userKeys?.length || 0)}
            </div>
            <p className="text-sm text-muted-foreground">System Keys</p>
            <p className="text-xs text-muted-foreground mt-1">
              Credit-based usage
            </p>
          </div>
          <div className="text-center">
            <div className="text-3xl font-syne font-bold text-blue-400 mb-2">
              100%
            </div>
            <p className="text-sm text-muted-foreground">Security</p>
            <p className="text-xs text-muted-foreground mt-1">
              Encrypted storage
            </p>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default ApiKeys;
