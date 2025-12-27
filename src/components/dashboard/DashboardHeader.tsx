import { Bell, Search, User, Zap, Command, AlertTriangle } from 'lucide-react';
import { motion } from 'framer-motion';
import { useCredits } from '@/hooks/useCredits';
import { useQuery } from '@tanstack/react-query';
import { creditApi } from '@/lib/api';

interface DashboardHeaderProps {
  onSearchClick: () => void;
}

const DashboardHeader = ({ onSearchClick }: DashboardHeaderProps) => {
  const { data: credits, isLoading } = useCredits();
  const { data: lowCreditsWarning } = useQuery({
    queryKey: ['low-credits'],
    queryFn: () => creditApi.checkLowCredits(),
    refetchInterval: 30000, // Check every 30 seconds
  });

  const hasLowCredits = lowCreditsWarning && (credits?.amount ?? 0) < 10;

  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="sticky top-0 z-30 bg-background/80 backdrop-blur-xl border-b border-border px-6 lg:px-8 py-4"
    >
      {/* Low Credits Warning Banner */}
      {hasLowCredits && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          className="bg-red-500/10 border-b border-red-500/20 px-6 py-3"
        >
          <div className="flex items-center gap-3">
            <AlertTriangle size={18} className="text-red-400 animate-pulse" />
            <p className="text-sm text-red-400 font-medium">
              Credits Running Low: {credits?.amount ?? 0} credits remaining.
              <button className="ml-2 text-primary hover:underline font-semibold">
                Upgrade Now
              </button>
            </p>
          </div>
        </motion.div>
      )}

      <div className="flex items-center justify-between gap-4">
        {/* Global Search Trigger */}
        <button
          onClick={onSearchClick}
          className="flex-1 max-w-md glass-card px-4 py-2.5 flex items-center gap-3 text-muted-foreground hover:text-foreground hover:border-primary/30 transition-all duration-300 group"
        >
          <Search size={18} />
          <span className="text-sm">Search anything...</span>
          <div className="ml-auto flex items-center gap-1 glass px-2 py-1 rounded text-xs">
            <Command size={12} />
            <span>K</span>
          </div>
        </button>

        {/* Right Side */}
        <div className="flex items-center gap-4">
          {/* Credit Balance */}
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className={`hidden md:flex items-center gap-2 glass-card px-4 py-2 ${
              hasLowCredits ? 'border-red-500/50 bg-red-500/5' : 'neon-border'
            }`}
          >
            <Zap size={18} className={hasLowCredits ? 'text-red-400' : 'text-primary'} />
            <div className="text-sm">
              <span className="text-muted-foreground">Credits:</span>
              <span className={`ml-1 font-bold ${hasLowCredits ? 'text-red-400' : 'text-primary'}`}>
                {isLoading ? '...' : credits?.amount ?? 0}
              </span>
            </div>
          </motion.div>

          {/* Notifications */}
          <button className="relative w-10 h-10 glass-card flex items-center justify-center text-muted-foreground hover:text-foreground hover:border-primary/30 transition-all duration-300">
            <Bell size={20} />
            <span className="absolute top-2 right-2 w-2 h-2 bg-primary rounded-full animate-pulse" />
          </button>

          {/* Profile */}
          <button className="flex items-center gap-3 glass-card px-3 py-2 hover:border-primary/30 transition-all duration-300">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary/30 to-primary/10 flex items-center justify-center neon-glow">
              <User size={18} className="text-primary" />
            </div>
            <div className="hidden md:block text-left">
              <p className="text-sm font-medium text-foreground">John Doe</p>
              <div className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                <span className="text-xs text-primary font-medium">Beta Member</span>
              </div>
            </div>
          </button>
        </div>
      </div>
    </motion.header>
  );
};

export default DashboardHeader;
