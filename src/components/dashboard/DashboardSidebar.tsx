import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  Radar,
  Factory,
  Target,
  Share2,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Zap,
  Shield,
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/supabase';

const menuItems = [
  { name: 'Overview', icon: LayoutDashboard, path: '/dashboard' },
  { name: 'Trend Radar', icon: Radar, path: '/dashboard/trends' },
  { name: 'Content Studio', icon: Factory, path: '/dashboard/content' },
  { name: 'Distribution Hub', icon: Share2, path: '/dashboard/distribution' },
  { name: 'Lead Hunter', icon: Target, path: '/dashboard/leads' },
];

const bottomItems = [
  { name: 'Settings', icon: Settings, path: '/dashboard/settings' },
];

const DashboardSidebar = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, signOut } = useAuth();

  useEffect(() => {
    const checkAdminAccess = async () => {
      if (!user) return;

      try {
        const { data: isAdminUser } = await supabase.rpc('is_admin_user', {
          user_email: user.email
        });
        setIsAdmin(isAdminUser || false);
      } catch (error) {
        console.error('Admin check failed:', error);
        setIsAdmin(false);
      }
    };

    checkAdminAccess();
  }, [user]);

  const handleLogout = async () => {
    await signOut();
    navigate('/login');
  };

  return (
    <motion.aside
      initial={{ x: -100, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.5 }}
      className={`fixed left-0 top-0 h-screen glass-strong border-r border-border z-40 transition-all duration-300 ${
        collapsed ? 'w-20' : 'w-64'
      }`}
    >
      <div className="flex flex-col h-full p-4">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-3 mb-8 px-2">
          <motion.div 
            className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center neon-glow-strong flex-shrink-0"
            whileHover={{ scale: 1.05 }}
            transition={{ type: 'spring', stiffness: 400 }}
          >
            <span className="font-syne font-bold text-primary-foreground text-lg">V</span>
          </motion.div>
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex flex-col"
            >
              <span className="font-syne font-bold text-lg text-foreground leading-tight">
                Viral Agent
              </span>
              <span className="text-xs text-primary font-medium">AI Command Center</span>
            </motion.div>
          )}
        </Link>

        {/* Navigation */}
        <nav className="flex-1 space-y-1">
          {menuItems.map((item, index) => {
            const isActive = location.pathname === item.path;
            return (
              <motion.div
                key={item.name}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Link
                  to={item.path}
                  className={`flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-300 group relative overflow-hidden ${
                    isActive
                      ? 'bg-primary/10 text-primary'
                      : 'text-muted-foreground hover:bg-muted/50 hover:text-foreground'
                  }`}
                >
                  {/* Active indicator */}
                  {isActive && (
                    <motion.div
                      layoutId="activeIndicator"
                      className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-primary rounded-r-full neon-glow"
                    />
                  )}

                  <item.icon
                    size={22}
                    className={`flex-shrink-0 transition-all duration-300 ${
                      isActive ? 'text-primary' : 'group-hover:text-primary'
                    }`}
                  />
                  {!collapsed && (
                    <span className="font-medium whitespace-nowrap">{item.name}</span>
                  )}

                  {/* Hover glow effect */}
                  {isActive && (
                    <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-transparent pointer-events-none" />
                  )}
                </Link>
              </motion.div>
            );
          })}

          {/* Admin Panel Link - Only show for admins */}
          {isAdmin && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: menuItems.length * 0.05 }}
            >
              <Link
                to="/admin/dashboard"
                className={`flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-300 group relative overflow-hidden ${
                  location.pathname === '/admin/dashboard'
                    ? 'bg-red-500/10 text-red-400'
                    : 'text-muted-foreground hover:bg-red-500/10 hover:text-red-400'
                }`}
              >
                {/* Active indicator */}
                {location.pathname === '/admin/dashboard' && (
                  <motion.div
                    layoutId="activeIndicator"
                    className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-red-500 rounded-r-full"
                  />
                )}

                <Shield
                  size={22}
                  className={`flex-shrink-0 transition-all duration-300 ${
                    location.pathname === '/admin/dashboard' ? 'text-red-400' : 'group-hover:text-red-400'
                  }`}
                />
                {!collapsed && (
                  <span className="font-medium whitespace-nowrap">Admin Panel</span>
                )}

                {/* Hover glow effect */}
                {location.pathname === '/admin/dashboard' && (
                  <div className="absolute inset-0 bg-gradient-to-r from-red-500/10 to-transparent pointer-events-none" />
                )}
              </Link>
            </motion.div>
          )}
        </nav>

        {/* Agent Status */}
        {!collapsed && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="glass-card p-4 mb-4 neon-border"
          >
            <div className="flex items-center gap-3 mb-3">
              <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center animate-pulse">
                <Zap size={16} className="text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">AI Agent</p>
                <p className="text-xs text-primary">Active & Running</p>
              </div>
            </div>
            <div className="h-1.5 bg-muted rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-primary to-primary/50 rounded-full"
                initial={{ width: '0%' }}
                animate={{ width: '78%' }}
                transition={{ duration: 1, delay: 0.5 }}
              />
            </div>
            <p className="text-xs text-muted-foreground mt-2">78% efficiency today</p>
          </motion.div>
        )}

        {/* Bottom Section */}
        <div className="space-y-1 pt-4 border-t border-border">
          {bottomItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.name}
                to={item.path}
                className={`flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-300 ${
                  isActive
                    ? 'bg-primary/10 text-primary'
                    : 'text-muted-foreground hover:bg-muted/50 hover:text-foreground'
                }`}
              >
                <item.icon size={22} className="flex-shrink-0" />
                {!collapsed && <span className="font-medium whitespace-nowrap">{item.name}</span>}
              </Link>
            );
          })}

          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-300 text-muted-foreground hover:bg-destructive/10 hover:text-destructive w-full"
          >
            <LogOut size={22} className="flex-shrink-0" />
            {!collapsed && <span className="font-medium whitespace-nowrap">Logout</span>}
          </button>
        </div>

        {/* Collapse Button */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 bg-card border border-border rounded-full flex items-center justify-center text-muted-foreground hover:text-primary hover:border-primary transition-all duration-300 neon-glow"
        >
          {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
        </button>
      </div>
    </motion.aside>
  );
};

export default DashboardSidebar;
