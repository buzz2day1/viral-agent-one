import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, User, ArrowRight, Eye, EyeOff, Github, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';
import { useReferral } from '@/hooks/useReferral';

interface DeviceFingerprint {
  user_agent?: string;
  screen_resolution?: string;
  timezone?: string;
  language?: string;
  platform?: string;
  cookie_enabled?: boolean;
  javascript_enabled?: boolean;
  do_not_track?: string;
  plugins_count?: number;
  canvas_fingerprint?: string;
  webgl_fingerprint?: string;
  fonts_list?: string[];
}

interface AuthFormProps {
  type: 'login' | 'signup';
}

const AuthForm = ({ type }: AuthFormProps) => {
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [emailValidating, setEmailValidating] = useState(false);
  const [emailValidation, setEmailValidation] = useState<{
    valid: boolean;
    reason?: string;
    message: string;
  } | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
  });
  const [deviceFingerprint, setDeviceFingerprint] = useState<DeviceFingerprint | null>(null);

  const isLogin = type === 'login';
  const navigate = useNavigate();
  const { processReferral } = useReferral();

  // Device fingerprinting
  useEffect(() => {
    if (!isLogin) {
      collectDeviceFingerprint();
    }
  }, [isLogin]);

  const collectDeviceFingerprint = async () => {
    try {
      const fingerprint = {
        user_agent: navigator.userAgent,
        screen_resolution: `${screen.width}x${screen.height}`,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        language: navigator.language,
        platform: navigator.platform,
        cookie_enabled: navigator.cookieEnabled,
        javascript_enabled: true,
        do_not_track: navigator.doNotTrack,
        plugins_count: navigator.plugins?.length || 0,
        canvas_fingerprint: await getCanvasFingerprint(),
        webgl_fingerprint: await getWebGLFingerprint(),
        fonts_list: await getFontsList()
      };

      setDeviceFingerprint(fingerprint);
    } catch (error) {
      console.error('Error collecting device fingerprint:', error);
      // Continue without fingerprinting if it fails
      setDeviceFingerprint({});
    }
  };

  const getCanvasFingerprint = (): Promise<string> => {
    return new Promise((resolve) => {
      try {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) return resolve('');

        ctx.textBaseline = 'top';
        ctx.font = '14px Arial';
        ctx.fillText('Canvas fingerprint test', 2, 2);
        ctx.fillStyle = 'rgba(102, 204, 0, 0.7)';
        ctx.fillRect(100, 5, 80, 20);

        resolve(canvas.toDataURL());
      } catch (error) {
        resolve('');
      }
    });
  };

  const getWebGLFingerprint = (): Promise<string> => {
    return new Promise((resolve) => {
      try {
        const canvas = document.createElement('canvas');
        const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
        if (!gl) return resolve('');

        const webglContext = gl as WebGLRenderingContext;
        const debugInfo = webglContext.getExtension('WEBGL_debug_renderer_info');
        if (debugInfo) {
          const vendor = webglContext.getParameter(debugInfo.UNMASKED_VENDOR_WEBGL);
          const renderer = webglContext.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL);
          resolve(`${vendor}|${renderer}`);
        } else {
          resolve('');
        }
      } catch (error) {
        resolve('');
      }
    });
  };

  const getFontsList = (): Promise<string[]> => {
    return new Promise((resolve) => {
      const fonts = [
        'Arial', 'Helvetica', 'Times New Roman', 'Courier New',
        'Verdana', 'Georgia', 'Palatino', 'Garamond', 'Bookman',
        'Comic Sans MS', 'Trebuchet MS', 'Arial Black', 'Impact'
      ];

      const availableFonts: string[] = [];

      fonts.forEach(font => {
        if (document.fonts.check(`12px "${font}"`)) {
          availableFonts.push(font);
        }
      });

      resolve(availableFonts);
    });
  };

  // Email validation function
  const validateEmail = async (email: string) => {
    if (!email) return;

    setEmailValidating(true);
    try {
      const { data, error } = await supabase.rpc('validate_email_for_signup', {
        email_address: email
      });

      if (error) throw error;
      setEmailValidation(data);
    } catch (error) {
      console.error('Email validation error:', error);
      setEmailValidation({
        valid: false,
        reason: 'validation_error',
        message: 'Unable to validate email. Please try again.'
      });
    } finally {
      setEmailValidating(false);
    }
  };

  // Handle email change with validation
  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const email = e.target.value;
    setFormData({ ...formData, email });

    // Clear previous validation
    setEmailValidation(null);

    // Validate email after user stops typing
    if (email && !isLogin) {
      const timeoutId = setTimeout(() => validateEmail(email), 500);
      return () => clearTimeout(timeoutId);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({
          email: formData.email,
          password: formData.password
        });
        if (error) throw error;

        // Check if email is verified for login
        const { data: verification, error: verificationError } = await supabase
          .from('email_verifications')
          .select('verified_at')
          .eq('email', formData.email)
          .maybeSingle();

        if (verificationError) {
          console.error('Verification check error:', verificationError);
          toast.error('Unable to verify email status. Please try again.');
          return;
        }

        if (!verification?.verified_at) {
          toast.error('Please verify your email before signing in.');
          return;
        }

        navigate('/dashboard');
      } else {
        // Validate email before signup
        if (!emailValidation?.valid) {
          toast.error('Please enter a valid email address.');
          return;
        }

        // Check device limits before signup
        if (deviceFingerprint) {
          const clientIP = '127.0.0.1'; // In production, get from request headers
          const { data: deviceCheck, error: deviceError } = await supabase.rpc('check_device_limits', {
            client_ip: clientIP,
            fingerprint_data: deviceFingerprint,
            user_email: formData.email
          });

          if (deviceError) {
            console.error('Device check error:', deviceError);
            toast.error('Unable to verify device. Please try again.');
            return;
          }

          if (!deviceCheck?.allowed) {
            toast.error(deviceCheck?.message || 'Account creation not allowed on this device.');
            return;
          }
        }

        const { error } = await supabase.auth.signUp({
          email: formData.email,
          password: formData.password,
          options: {
            data: {
              full_name: formData.name
            }
          }
        });
        if (error) throw error;

        toast.success('Account created! Check your email for verification link.');
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-6 py-24 relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-background" />
      <div className="absolute inset-0 gradient-mesh opacity-50" />
      <div className="absolute inset-0 grid-pattern opacity-20" />
      
      {/* Floating Orbs */}
      <motion.div
        animate={{ y: [0, -30, 0], opacity: [0.2, 0.4, 0.2] }}
        transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute top-1/4 left-1/4 w-72 h-72 rounded-full bg-primary/10 blur-3xl"
      />
      <motion.div
        animate={{ y: [0, 30, 0], opacity: [0.15, 0.3, 0.15] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
        className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full bg-primary/5 blur-3xl"
      />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="w-full max-w-md relative z-10"
      >
        {/* Logo */}
        <Link to="/" className="flex items-center justify-center gap-3 mb-8">
          <motion.div 
            className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center neon-glow-strong"
            whileHover={{ scale: 1.1, rotate: 5 }}
            transition={{ type: 'spring', stiffness: 400 }}
          >
            <span className="font-syne font-bold text-primary-foreground text-xl">V</span>
          </motion.div>
          <span className="font-syne font-bold text-2xl text-foreground">
            Viral Agent <span className="text-primary">One</span>
          </span>
        </Link>

        {/* Form Card */}
        <div className="glass-strong p-8 md:p-10 neon-border">
          <div className="text-center mb-8">
            <h1 className="font-syne font-bold text-2xl md:text-3xl text-foreground mb-2">
              {isLogin ? 'Welcome Back' : 'Join the Revolution'}
            </h1>
            <p className="text-muted-foreground">
              {isLogin
                ? 'Sign in to access your AI marketing dashboard'
                : 'Create your account and activate your AI agent'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Name Field (Signup only) */}
            {!isLogin && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                transition={{ duration: 0.3 }}
              >
                <label className="block text-sm font-medium text-foreground mb-2">
                  Full Name
                </label>
                <div className="relative group">
                  <User size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" />
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Enter your name"
                  aria-label="Full name"
                  className="w-full glass py-3.5 pl-12 pr-4 rounded-xl border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 bg-transparent text-foreground placeholder:text-muted-foreground transition-all duration-300"
                />
                </div>
              </motion.div>
            )}

            {/* Email Field */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Email Address
              </label>
              <div className="relative group">
                <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" />
                <input
                  type="email"
                  value={formData.email}
                  onChange={handleEmailChange}
                  placeholder="Enter your email"
                  aria-label="Email address"
                  aria-describedby={emailValidation ? "email-validation-message" : undefined}
                  className={`w-full glass py-3.5 pl-12 pr-12 rounded-xl border focus:ring-2 focus:ring-primary/20 bg-transparent text-foreground placeholder:text-muted-foreground transition-all duration-300 ${
                    emailValidation
                      ? emailValidation.valid
                        ? 'border-green-500 focus:border-green-500'
                        : 'border-red-500 focus:border-red-500'
                      : 'border-border focus:border-primary'
                  }`}
                />
                {/* Validation Icon */}
                <div className="absolute right-4 top-1/2 -translate-y-1/2">
                  {emailValidating ? (
                    <Loader2 size={18} className="animate-spin text-primary" />
                  ) : emailValidation ? (
                    emailValidation.valid ? (
                      <CheckCircle size={18} className="text-green-500" />
                    ) : (
                      <AlertCircle size={18} className="text-red-500" />
                    )
                  ) : null}
                </div>
              </div>

              {/* Validation Message */}
              {emailValidation && !emailValidation.valid && (
                <motion.p
                  id="email-validation-message"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="text-red-500 text-xs mt-1 flex items-center gap-1"
                  role="alert"
                  aria-live="polite"
                >
                  <AlertCircle size={12} />
                  {emailValidation.message}
                </motion.p>
              )}

              {emailValidation && emailValidation.valid && (
                <motion.p
                  id="email-validation-message"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="text-green-500 text-xs mt-1 flex items-center gap-1"
                  role="status"
                  aria-live="polite"
                >
                  <CheckCircle size={12} />
                  {emailValidation.message}
                </motion.p>
              )}
            </div>

            {/* Password Field */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Password
              </label>
              <div className="relative group">
                <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  placeholder="Enter your password"
                  aria-label="Password"
                  className="w-full glass py-3.5 pl-12 pr-12 rounded-xl border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 bg-transparent text-foreground placeholder:text-muted-foreground transition-all duration-300"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary transition-colors"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Forgot Password (Login only) */}
            {isLogin && (
              <div className="text-right">
                <Link to="/forgot-password" className="text-sm text-primary hover:underline">
                  Forgot password?
                </Link>
              </div>
            )}

            {/* Submit Button */}
            <motion.button
              type="submit"
              aria-label={isLogin ? 'Sign in to your account' : 'Create new account'}
              className="w-full btn-neon flex items-center justify-center gap-2 group py-4"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <span>{isLogin ? 'Sign In' : 'Create Account'}</span>
              <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </motion.button>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-4 my-8">
            <div className="flex-1 h-px bg-border" />
            <span className="text-muted-foreground text-sm">or continue with</span>
            <div className="flex-1 h-px bg-border" />
          </div>

          {/* Social Login */}
          <div className="grid grid-cols-2 gap-4">
            <motion.button
              onClick={async () => {
                try {
                  const { error } = await supabase.auth.signInWithOAuth({
                    provider: 'google',
                    options: { redirectTo: window.location.origin + '/dashboard' }
                  });
                  if (error) throw error;
                } catch (error) {
                  toast.error('Failed to sign in with Google');
                }
              }}
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
              className="glass py-3.5 px-4 rounded-xl border border-border hover:border-primary/50 hover:neon-glow transition-all duration-300 flex items-center justify-center gap-2 text-foreground"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              <span className="text-sm font-medium">Google</span>
            </motion.button>
            <motion.button
              onClick={async () => {
                try {
                  const { error } = await supabase.auth.signInWithOAuth({
                    provider: 'github',
                    options: { redirectTo: window.location.origin + '/dashboard' }
                  });
                  if (error) throw error;
                } catch (error) {
                  toast.error('Failed to sign in with GitHub');
                }
              }}
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
              className="glass py-3.5 px-4 rounded-xl border border-border hover:border-primary/50 hover:neon-glow transition-all duration-300 flex items-center justify-center gap-2 text-foreground"
            >
              <Github size={20} />
              <span className="text-sm font-medium">GitHub</span>
            </motion.button>
          </div>

          {/* Switch Auth */}
          <p className="text-center text-muted-foreground mt-8">
            {isLogin ? "Don't have an account? " : 'Already have an account? '}
            <Link
              to={isLogin ? '/signup' : '/login'}
              className="text-primary hover:underline font-medium"
            >
              {isLogin ? 'Sign up' : 'Sign in'}
            </Link>
          </p>
        </div>

        {/* Footer */}
        <p className="text-center text-muted-foreground text-sm mt-8">
          By continuing, you agree to our{' '}
          <Link to="/terms" className="text-primary hover:underline">Terms</Link>
          {' '}and{' '}
          <Link to="/privacy" className="text-primary hover:underline">Privacy Policy</Link>
        </p>
      </motion.div>
    </div>
  );
};

export default AuthForm;
