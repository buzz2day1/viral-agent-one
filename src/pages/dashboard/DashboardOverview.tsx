import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  TrendingUp,
  Users,
  FileVideo,
  Zap,
  ArrowUpRight,
  Terminal,
  Activity,
  Play,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import OnboardingTour from '@/components/OnboardingTour';

const stats = [
  { title: 'Content Generated', value: '2,847', change: '+127 today', icon: FileVideo, trend: 'up' },
  { title: 'Leads Captured', value: '1,234', change: '+43 today', icon: Users, trend: 'up' },
  { title: 'Success Rate', value: '94.2%', change: '+2.1%', icon: TrendingUp, trend: 'up' },
  { title: 'Active Trends', value: '156', change: '23 hot', icon: Zap, trend: 'up' },
];

const chartData = [
  { name: '00:00', value: 400, leads: 24 },
  { name: '04:00', value: 300, leads: 13 },
  { name: '08:00', value: 600, leads: 48 },
  { name: '12:00', value: 800, leads: 67 },
  { name: '16:00', value: 1500, leads: 89 },
  { name: '20:00', value: 1200, leads: 72 },
  { name: 'Now', value: 1800, leads: 94 },
];

const agentLogs = [
  { type: 'SYSTEM', message: 'Initializing Viral Agent One v2.4.1...', time: '00:00:01' },
  { type: 'AI', message: 'Neural networks loaded. Ready for operation.', time: '00:00:03' },
  { type: 'SCAN', message: 'Scanning TikTok trends... 1,247 topics found', time: '00:00:15' },
  { type: 'AI', message: 'Generating viral hook for #AIRevolution...', time: '00:00:28' },
  { type: 'BOT', message: 'Lead found on LinkedIn: Sarah J. (TechCorp CEO)', time: '00:00:45' },
  { type: 'SYSTEM', message: 'Content Factory: Video #847 rendering...', time: '00:01:02' },
  { type: 'AI', message: 'Analyzing competitor content patterns...', time: '00:01:18' },
  { type: 'BOT', message: 'Outreach email sent to 12 qualified leads', time: '00:01:34' },
  { type: 'SCAN', message: 'X/Twitter: Detecting emerging hashtag #FutureOfWork', time: '00:01:52' },
  { type: 'AI', message: 'Script generated: "5 AI Tools That Will..."', time: '00:02:08' },
  { type: 'SYSTEM', message: 'Distribution: Posted to 4 platforms successfully', time: '00:02:25' },
  { type: 'BOT', message: 'Lead Hunter: 3 new high-value prospects identified', time: '00:02:41' },
];

const trendingTopics = [
  { topic: '#AIMarketing', score: 94, platform: 'TikTok', status: 'Exploding' },
  { topic: 'Remote Work 2025', score: 87, platform: 'LinkedIn', status: 'Rising' },
  { topic: '#ProductivityHacks', score: 82, platform: 'YouTube', status: 'Peak' },
  { topic: 'AI Automation', score: 79, platform: 'X', status: 'Rising' },
  { topic: '#SideHustle', score: 76, platform: 'TikTok', status: 'Stable' },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

const DashboardOverview = () => {
  const [logs, setLogs] = useState(agentLogs.slice(0, 5));
  const [logIndex, setLogIndex] = useState(5);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const terminalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Check if user has seen onboarding
    const hasSeenOnboarding = localStorage.getItem('viral-agent-onboarding-completed');
    if (!hasSeenOnboarding) {
      // Show onboarding after a brief delay
      const timer = setTimeout(() => {
        setShowOnboarding(true);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setLogIndex((prev) => {
        const newIndex = (prev + 1) % agentLogs.length;
        setLogs((prevLogs) => {
          const newLogs = [...prevLogs, agentLogs[newIndex]];
          return newLogs.slice(-8);
        });
        return newIndex;
      });
    }, 2500);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [logs]);

  const getLogColor = (type: string) => {
    switch (type) {
      case 'SYSTEM': return 'text-blue-400';
      case 'AI': return 'text-primary';
      case 'BOT': return 'text-purple-400';
      case 'SCAN': return 'text-yellow-400';
      default: return 'text-muted-foreground';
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
      <motion.div variants={itemVariants} className="flex items-center justify-between">
        <div>
          <h1 className="font-syne font-bold text-2xl md:text-3xl text-foreground mb-2">
            The Pulse <span className="text-primary">●</span>
          </h1>
          <p className="text-muted-foreground">
            Real-time AI agent activity and performance metrics
          </p>
        </div>
        <motion.div
          animate={{ scale: [1, 1.05, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="hidden md:flex items-center gap-2 glass-card px-4 py-2 neon-border"
        >
          <Activity size={18} className="text-primary animate-pulse" />
          <span className="text-sm text-foreground font-medium">Live</span>
        </motion.div>
      </motion.div>

      {/* Stats Grid */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.title}
            variants={itemVariants}
            whileHover={{ scale: 1.02, y: -5 }}
            className="glass-card p-6 group hover:neon-border transition-all duration-500 relative overflow-hidden"
          >
            {/* Background glow */}
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            
            <div className="relative z-10">
              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 group-hover:neon-glow transition-all duration-300">
                  <stat.icon size={24} className="text-primary" />
                </div>
                <span className="flex items-center gap-1 text-sm font-medium text-primary">
                  <ArrowUpRight size={16} />
                </span>
              </div>
              <h3 className="text-3xl font-syne font-bold text-foreground mb-1">
                {stat.value}
              </h3>
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">{stat.title}</p>
                <span className="text-xs text-primary font-medium">{stat.change}</span>
              </div>
            </div>
          </motion.div>
        ))}
      </motion.div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Live Agent Terminal */}
        <motion.div
          variants={itemVariants}
          className="lg:col-span-2 glass-card overflow-hidden neon-border"
        >
          <div className="flex items-center gap-3 p-4 border-b border-border bg-card/50">
            <Terminal size={20} className="text-primary" />
            <h3 className="font-syne font-semibold text-foreground">Live Agent Activity</h3>
            <div className="ml-auto flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
              <span className="text-xs text-muted-foreground">Processing</span>
            </div>
          </div>
          <div
            ref={terminalRef}
            className="h-[300px] overflow-y-auto p-4 font-mono text-sm bg-black/50 scroll-smooth"
          >
            {logs.map((log, index) => (
              <motion.div
                key={`${log.time}-${index}`}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-start gap-3 py-2 border-b border-border/30 last:border-0"
              >
                <span className="text-muted-foreground font-medium">{log.time}</span>
                <span className={`font-bold ${getLogColor(log.type)}`}>[{log.type}]</span>
                <span className="text-foreground/90">{log.message}</span>
              </motion.div>
            ))}
            <div className="flex items-center gap-2 pt-2 text-muted-foreground">
              <span className="animate-pulse">▌</span>
              <span className="text-xs">Awaiting next action...</span>
            </div>
          </div>
        </motion.div>

        {/* Trending Topics */}
        <motion.div variants={itemVariants} className="glass-card overflow-hidden">
          <div className="p-4 border-b border-border">
            <h3 className="font-syne font-semibold text-foreground flex items-center gap-2">
              <Zap size={18} className="text-primary" />
              Trending Now
            </h3>
          </div>
          <div className="p-4 space-y-3">
            {trendingTopics.map((topic, index) => (
              <motion.div
                key={topic.topic}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 + index * 0.1 }}
                className="flex items-center gap-3 p-3 rounded-xl bg-muted/30 hover:bg-muted/50 transition-colors cursor-pointer group"
              >
                <div className="flex-1">
                  <p className="font-medium text-foreground group-hover:text-primary transition-colors">
                    {topic.topic}
                  </p>
                  <p className="text-xs text-muted-foreground">{topic.platform}</p>
                </div>
                <div className="text-right">
                  <div className="flex items-center gap-1">
                    <div className="w-12 h-2 bg-muted rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${topic.score}%` }}
                        transition={{ duration: 1, delay: 0.5 + index * 0.1 }}
                        className="h-full bg-gradient-to-r from-primary to-primary/50 rounded-full"
                      />
                    </div>
                    <span className="text-sm font-bold text-primary">{topic.score}%</span>
                  </div>
                  <span className={`text-xs ${
                    topic.status === 'Exploding' ? 'text-primary' :
                    topic.status === 'Rising' ? 'text-yellow-400' :
                    'text-muted-foreground'
                  }`}>
                    {topic.status}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Performance Chart */}
      <motion.div variants={itemVariants} className="glass-card p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="font-syne font-semibold text-lg text-foreground">
              24-Hour Performance
            </h3>
            <p className="text-sm text-muted-foreground">Content reach & lead generation</p>
          </div>
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-primary" />
              <span className="text-sm text-muted-foreground">Reach</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-primary/40" />
              <span className="text-sm text-muted-foreground">Leads</span>
            </div>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#39FF14" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#39FF14" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="colorLeads" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#39FF14" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#39FF14" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis dataKey="name" stroke="rgba(255,255,255,0.3)" fontSize={12} />
            <YAxis stroke="rgba(255,255,255,0.3)" fontSize={12} />
            <Tooltip
              contentStyle={{
                backgroundColor: 'rgba(0,0,0,0.95)',
                border: '1px solid rgba(57,255,20,0.3)',
                borderRadius: '12px',
                boxShadow: '0 0 20px rgba(57,255,20,0.2)',
              }}
              labelStyle={{ color: '#fff', fontWeight: 'bold' }}
              itemStyle={{ color: '#39FF14' }}
            />
            <Area
              type="monotone"
              dataKey="value"
              stroke="#39FF14"
              fillOpacity={1}
              fill="url(#colorValue)"
              strokeWidth={2}
            />
            <Area
              type="monotone"
              dataKey="leads"
              stroke="#39FF14"
              fillOpacity={1}
              fill="url(#colorLeads)"
              strokeWidth={2}
              strokeOpacity={0.4}
            />
          </AreaChart>
        </ResponsiveContainer>
      </motion.div>

      {/* Onboarding Tour */}
      <OnboardingTour
        isOpen={showOnboarding}
        onClose={() => setShowOnboarding(false)}
      />
    </motion.div>
  );
};

export default DashboardOverview;
