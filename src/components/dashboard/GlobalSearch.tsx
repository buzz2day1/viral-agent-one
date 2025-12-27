import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, LayoutDashboard, Radar, Factory, Share2, Target, Settings, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface GlobalSearchProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const searchItems = [
  { icon: LayoutDashboard, label: 'Overview', path: '/dashboard', category: 'Pages' },
  { icon: Radar, label: 'Trend Radar', path: '/dashboard/trends', category: 'Pages' },
  { icon: Factory, label: 'Content Studio', path: '/dashboard/content', category: 'Pages' },
  { icon: Share2, label: 'Distribution Hub', path: '/dashboard/distribution', category: 'Pages' },
  { icon: Target, label: 'Lead Hunter', path: '/dashboard/leads', category: 'Pages' },
  { icon: Settings, label: 'Settings', path: '/dashboard/settings', category: 'Pages' },
];

const recentSearches = ['AI Marketing', 'TikTok trends', 'Lead generation', 'Content ideas'];

const GlobalSearch = ({ open, onOpenChange }: GlobalSearchProps) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 100);
    } else {
      setQuery('');
    }
  }, [open]);

  const filteredItems = searchItems.filter(item =>
    item.label.toLowerCase().includes(query.toLowerCase())
  );

  const handleSelect = (path: string) => {
    navigate(path);
    onOpenChange(false);
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => onOpenChange(false)}
            className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50"
          />

          {/* Search Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -20 }}
            transition={{ duration: 0.2 }}
            className="fixed top-[15%] left-1/2 -translate-x-1/2 w-full max-w-2xl z-50 px-4"
          >
            <div className="glass-strong neon-border overflow-hidden">
              {/* Search Input */}
              <div className="flex items-center gap-4 p-4 border-b border-border">
                <Search size={20} className="text-primary" />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search commands, pages, or actions..."
                  className="flex-1 bg-transparent text-foreground placeholder:text-muted-foreground outline-none text-lg"
                />
                <button
                  onClick={() => onOpenChange(false)}
                  className="w-8 h-8 glass rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Results */}
              <div className="max-h-[60vh] overflow-y-auto p-2">
                {query === '' ? (
                  <>
                    {/* Recent Searches */}
                    <div className="p-2">
                      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2 px-2">
                        Recent Searches
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {recentSearches.map((search) => (
                          <button
                            key={search}
                            onClick={() => setQuery(search)}
                            className="glass px-3 py-1.5 rounded-full text-sm text-muted-foreground hover:text-foreground hover:border-primary/30 transition-all"
                          >
                            {search}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Quick Actions */}
                    <div className="p-2 mt-4">
                      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2 px-2">
                        Quick Navigation
                      </p>
                      {searchItems.map((item, index) => (
                        <motion.button
                          key={item.path}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.05 }}
                          onClick={() => handleSelect(item.path)}
                          className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-primary/10 transition-colors group"
                        >
                          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                            <item.icon size={20} className="text-primary" />
                          </div>
                          <span className="flex-1 text-left text-foreground font-medium">
                            {item.label}
                          </span>
                          <ArrowRight size={16} className="text-muted-foreground group-hover:text-primary transition-colors" />
                        </motion.button>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="p-2">
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2 px-2">
                      Results
                    </p>
                    {filteredItems.length > 0 ? (
                      filteredItems.map((item, index) => (
                        <motion.button
                          key={item.path}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.05 }}
                          onClick={() => handleSelect(item.path)}
                          className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-primary/10 transition-colors group"
                        >
                          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                            <item.icon size={20} className="text-primary" />
                          </div>
                          <span className="flex-1 text-left text-foreground font-medium">
                            {item.label}
                          </span>
                          <span className="text-xs text-muted-foreground">{item.category}</span>
                        </motion.button>
                      ))
                    ) : (
                      <p className="text-center text-muted-foreground py-8">
                        No results found for "{query}"
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="border-t border-border p-3 flex items-center justify-between text-xs text-muted-foreground">
                <div className="flex items-center gap-4">
                  <span className="flex items-center gap-1">
                    <kbd className="glass px-1.5 py-0.5 rounded">↑</kbd>
                    <kbd className="glass px-1.5 py-0.5 rounded">↓</kbd>
                    to navigate
                  </span>
                  <span className="flex items-center gap-1">
                    <kbd className="glass px-1.5 py-0.5 rounded">Enter</kbd>
                    to select
                  </span>
                </div>
                <span className="flex items-center gap-1">
                  <kbd className="glass px-1.5 py-0.5 rounded">Esc</kbd>
                  to close
                </span>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default GlobalSearch;
