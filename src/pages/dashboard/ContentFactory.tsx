import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Sparkles,
  FileText,
  Mic,
  Video,
  Play,
  Pause,
  RefreshCw,
  Download,
  Copy,
  Wand2,
  Loader2,
  TrendingUp,
} from 'lucide-react';
import { contentApi, trendsApi, videoAssetsApi } from '@/lib/api';

const templates = [
  { name: 'Viral Hook', description: 'Attention-grabbing opener' },
  { name: 'Story Arc', description: 'Narrative-driven content' },
  { name: 'Listicle', description: 'Numbered tips format' },
  { name: 'Tutorial', description: 'How-to walkthrough' },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

const ContentFactory = () => {
  const [searchParams] = useSearchParams();
  const [script, setScript] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeTab, setActiveTab] = useState<'script' | 'voice' | 'video'>('script');
  const [prompt, setPrompt] = useState('');
  const [selectedVideoAsset, setSelectedVideoAsset] = useState<string>('');
  const [selectedVoice, setSelectedVoice] = useState<string>('voice_1');
  const [isAssembling, setIsAssembling] = useState(false);
  const queryClient = useQueryClient();

  const trendId = searchParams.get('trend');

  // Fetch selected trend if coming from TrendRadar
  const { data: selectedTrend } = useQuery({
    queryKey: ['trend', trendId],
    queryFn: () => trendId ? trendsApi.getTrend(trendId) : null,
    enabled: !!trendId,
  });

  // Fetch user's content
  const { data: content, isLoading: contentLoading } = useQuery({
    queryKey: ['content'],
    queryFn: () => contentApi.getContent(),
  });

  // Generate script mutation
  const generateMutation = useMutation({
    mutationFn: (data: { trendId?: string; prompt?: string }) =>
      data.trendId ? contentApi.generateScript(data.trendId, data.prompt) : contentApi.generateScript('', data.prompt),
    onSuccess: (newContent) => {
      setScript(newContent.content);
      setIsGenerating(false);
      queryClient.invalidateQueries({ queryKey: ['content'] });
    },
    onError: () => {
      setIsGenerating(false);
    },
  });

  const handleGenerateScript = () => {
    if (!prompt.trim()) return;

    setIsGenerating(true);
    setScript('');

    // Start with the prompt text and then call the API
    const promptText = prompt;
    let index = 0;

    const typeInterval = setInterval(() => {
      if (index < promptText.length) {
        setScript(prev => prev + promptText[index]);
        index++;
      } else {
        clearInterval(typeInterval);
        // Now call the actual API
        generateMutation.mutate({
          trendId: trendId || undefined,
          prompt: prompt,
        });
      }
    }, 20);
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
            Content Studio
          </h1>
          <p className="text-muted-foreground">
            AI-powered content creation: Script → Voice → Video
          </p>
        </div>
      </motion.div>

      {/* Workflow Tabs */}
      <motion.div variants={itemVariants} className="flex items-center gap-2 glass-card p-2 w-fit">
        {[
          { id: 'script', icon: FileText, label: 'Script' },
          { id: 'voice', icon: Mic, label: 'Voice' },
          { id: 'video', icon: Video, label: 'Video' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as 'script' | 'voice' | 'video')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl font-medium transition-all duration-300 ${
              activeTab === tab.id
                ? 'bg-primary text-primary-foreground neon-glow'
                : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
            }`}
          >
            <tab.icon size={18} />
            <span>{tab.label}</span>
          </button>
        ))}
      </motion.div>

      {/* Main Content Area */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: AI Script Generator */}
        <motion.div variants={itemVariants} className="glass-card overflow-hidden">
          <div className="p-4 border-b border-border flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Sparkles size={20} className="text-primary" />
              <h3 className="font-syne font-semibold text-foreground">AI Script Generator</h3>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => script && navigator.clipboard.writeText(script)}
                className="p-2 glass rounded-lg text-muted-foreground hover:text-foreground transition-colors"
              >
                <Copy size={16} />
              </button>
              <button className="p-2 glass rounded-lg text-muted-foreground hover:text-foreground transition-colors">
                <Download size={16} />
              </button>
            </div>
          </div>

          {/* Input Area */}
          <div className="p-4 border-b border-border">
            <div className="flex flex-col gap-4">
              <div className="grid grid-cols-2 gap-2">
                {templates.map((template) => (
                  <button
                    key={template.name}
                    className="glass px-3 py-2 rounded-xl text-left hover:border-primary/30 transition-colors"
                  >
                    <p className="text-sm font-medium text-foreground">{template.name}</p>
                    <p className="text-xs text-muted-foreground">{template.description}</p>
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="Describe your content idea..."
                  className="flex-1 glass py-3 px-4 rounded-xl border border-border focus:border-primary focus:ring-1 focus:ring-primary bg-transparent text-foreground placeholder:text-muted-foreground transition-all duration-300"
                />
                <button
                  onClick={handleGenerateScript}
                  disabled={isGenerating || !prompt.trim()}
                  className="btn-neon py-3 px-6 flex items-center gap-2 disabled:opacity-50"
                >
                  {isGenerating ? (
                    <RefreshCw size={18} className="animate-spin" />
                  ) : (
                    <Wand2 size={18} />
                  )}
                  <span>{isGenerating ? 'Writing...' : 'Generate'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Script Output */}
          <div className="h-[400px] p-4 overflow-y-auto font-mono text-sm bg-black/30">
            {script ? (
              <pre className="whitespace-pre-wrap text-foreground/90 select-text script-output">{script}</pre>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-muted-foreground">
                <FileText size={48} className="mb-4 opacity-30" />
                <p>Your AI-generated script will appear here</p>
                <p className="text-sm mt-2">Click "Generate" to create viral content</p>
              </div>
            )}
            {isGenerating && (
              <span className="inline-block w-2 h-4 bg-primary animate-pulse ml-1" />
            )}
          </div>
        </motion.div>

        {/* Right: Video Preview */}
        <motion.div variants={itemVariants} className="glass-card overflow-hidden">
          <div className="p-4 border-b border-border flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Video size={20} className="text-primary" />
              <h3 className="font-syne font-semibold text-foreground">Video Preview</h3>
            </div>
            <span className="glass px-3 py-1 rounded-full text-xs text-muted-foreground">
              Preview Mode
            </span>
          </div>

          {/* Video Preview Area */}
          <div className="aspect-[9/16] max-h-[500px] mx-auto bg-black/50 relative flex items-center justify-center">
            {/* Neon Loading State */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="relative">
                {/* Outer ring */}
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
                  className="w-32 h-32 rounded-full border-2 border-primary/20"
                  style={{
                    borderTopColor: '#39FF14',
                    boxShadow: '0 0 20px rgba(57,255,20,0.3)',
                  }}
                />
                {/* Inner ring */}
                <motion.div
                  animate={{ rotate: -360 }}
                  transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                  className="absolute inset-4 rounded-full border-2 border-primary/20"
                  style={{
                    borderBottomColor: '#39FF14',
                    boxShadow: '0 0 15px rgba(57,255,20,0.2)',
                  }}
                />
                {/* Center icon */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <Video size={32} className="text-primary/50" />
                </div>
              </div>
            </div>

            {/* Status text */}
            <div className="absolute bottom-8 left-0 right-0 text-center">
              <p className="text-sm text-muted-foreground">Waiting for content...</p>
              <p className="text-xs text-primary mt-1">Generate a script to preview</p>
            </div>

            {/* Frame guides */}
            <div className="absolute inset-4 border border-dashed border-primary/20 rounded-lg pointer-events-none" />
          </div>

          {/* Controls */}
          <div className="p-4 border-t border-border">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <button className="w-10 h-10 glass rounded-xl flex items-center justify-center text-muted-foreground hover:text-primary transition-colors">
                  <Play size={20} />
                </button>
                <button className="w-10 h-10 glass rounded-xl flex items-center justify-center text-muted-foreground hover:text-primary transition-colors">
                  <Pause size={20} />
                </button>
              </div>
              <div className="flex-1 mx-4">
                <div className="h-1 bg-muted rounded-full overflow-hidden">
                  <div className="h-full w-0 bg-primary rounded-full" />
                </div>
              </div>
              <span className="text-sm text-muted-foreground font-mono">0:00 / 0:45</span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Video Assembly Section - Only show when script is generated */}
      {script && (
        <motion.div variants={itemVariants} className="glass-card p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
              <Video size={24} className="text-primary" />
            </div>
            <div>
              <h3 className="font-syne font-semibold text-lg text-foreground">
                Video Assembly Studio
              </h3>
              <p className="text-sm text-muted-foreground">
                Transform your script into a complete video with AI-powered visuals and voiceover
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Visual Search */}
            <div className="space-y-4">
              <h4 className="font-medium text-foreground flex items-center gap-2">
                <Sparkles size={18} className="text-primary" />
                Visual Search
              </h4>
              <p className="text-xs text-muted-foreground">
                AI-powered background videos and images for your content
              </p>

              {/* Visual Assets Grid */}
              <div className="grid grid-cols-2 gap-3 max-h-64 overflow-y-auto">
                {Array.from({ length: 4 }).map((_, i) => (
                  <motion.div
                    key={i}
                    whileHover={{ scale: 1.02 }}
                    className={`aspect-video rounded-xl overflow-hidden cursor-pointer border-2 transition-all ${
                      selectedVideoAsset === `asset_${i}`
                        ? 'border-primary neon-glow'
                        : 'border-border hover:border-primary/50'
                    }`}
                    onClick={() => setSelectedVideoAsset(selectedVideoAsset === `asset_${i}` ? '' : `asset_${i}`)}
                  >
                    <div className="w-full h-full bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center">
                      <Video size={32} className="text-primary/60" />
                    </div>
                    <div className="p-2 bg-black/50">
                      <p className="text-xs text-foreground font-medium truncate">
                        Background {i + 1}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Voiceover Selection */}
            <div className="space-y-4">
              <h4 className="font-medium text-foreground flex items-center gap-2">
                <Mic size={18} className="text-primary" />
                AI Voiceover
              </h4>
              <p className="text-xs text-muted-foreground">
                Choose from professional AI voices powered by ElevenLabs
              </p>

              {/* Voice Options */}
              <div className="space-y-3">
                {[
                  { id: 'voice_1', name: 'Professional Male', accent: 'American', desc: 'Clear and authoritative' },
                  { id: 'voice_2', name: 'Friendly Female', accent: 'British', desc: 'Warm and engaging' },
                  { id: 'voice_3', name: 'Energetic Youth', accent: 'Australian', desc: 'High-energy and viral' },
                ].map((voice) => (
                  <motion.div
                    key={voice.id}
                    whileHover={{ scale: 1.01 }}
                    className={`p-4 rounded-xl cursor-pointer border-2 transition-all ${
                      selectedVoice === voice.id
                        ? 'border-primary bg-primary/5 neon-glow'
                        : 'border-border hover:border-primary/50 bg-muted/30'
                    }`}
                    onClick={() => setSelectedVoice(voice.id)}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-foreground text-sm">{voice.name}</p>
                        <p className="text-xs text-muted-foreground">{voice.accent} • {voice.desc}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button className="w-8 h-8 rounded-lg bg-primary/10 hover:bg-primary/20 flex items-center justify-center">
                          <Play size={14} className="text-primary" />
                        </button>
                        {selectedVoice === voice.id && (
                          <div className="w-4 h-4 rounded-full bg-primary animate-pulse" />
                        )}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>

          {/* Assembly Controls */}
          <div className="flex items-center justify-between mt-6 pt-6 border-t border-border">
            <div className="text-sm text-muted-foreground">
              <p>Selected: {selectedVideoAsset ? '1 background video' : 'No background'} • Voice: {selectedVoice.replace('voice_', 'Voice ')}</p>
            </div>
            <div className="flex items-center gap-3">
              <button className="btn-glass py-3 px-6 flex items-center gap-2">
                <Download size={18} />
                <span>Export Script</span>
              </button>
              <button
                disabled={!selectedVideoAsset || isAssembling}
                className="btn-neon py-3 px-8 flex items-center gap-2 disabled:opacity-50"
              >
                {isAssembling ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    <span>Assembling...</span>
                  </>
                ) : (
                  <>
                    <Video size={18} />
                    <span>Assemble Video (50 Credits)</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </motion.div>
      )}

      {/* Recent Content */}
      <motion.div variants={itemVariants} className="glass-card p-6">
        <h3 className="font-syne font-semibold text-lg text-foreground mb-4">
          Recent Creations
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {contentLoading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="glass p-4 rounded-xl">
                <div className="aspect-video bg-black/30 rounded-lg mb-3 flex items-center justify-center">
                  <Loader2 size={24} className="animate-spin text-primary" />
                </div>
                <div className="h-4 bg-muted/30 rounded mb-2 animate-pulse" />
                <div className="h-3 bg-muted/20 rounded animate-pulse" />
              </div>
            ))
          ) : content && content.length > 0 ? (
            content.slice(0, 3).map((item) => (
              <div key={item.id} className="glass p-4 rounded-xl hover:border-primary/30 transition-colors cursor-pointer">
                <div className="aspect-video bg-black/30 rounded-lg mb-3 flex items-center justify-center">
                  {item.type === 'video' ? (
                    <Video size={24} className="text-muted-foreground" />
                  ) : item.type === 'script' ? (
                    <FileText size={24} className="text-muted-foreground" />
                  ) : (
                    <FileText size={24} className="text-muted-foreground" />
                  )}
                </div>
                <p className="font-medium text-foreground text-sm truncate">{item.title || `${item.type} creation`}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {new Date(item.created_at).toLocaleDateString()}
                </p>
              </div>
            ))
          ) : (
            <div className="col-span-3 text-center py-8 text-muted-foreground">
              <FileText size={48} className="mx-auto mb-4 opacity-30" />
              <p>No content created yet</p>
              <p className="text-sm mt-2">Generate your first script to get started</p>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
};

export default ContentFactory;
