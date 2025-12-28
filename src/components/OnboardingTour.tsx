import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronLeft, ChevronRight, Play, TrendingUp, Sparkles, Users, BarChart3 } from 'lucide-react';

interface OnboardingTourProps {
  isOpen: boolean;
  onClose: () => void;
}

const steps = [
  {
    title: "Welcome to Viral Agent One",
    description: "The most advanced AI-powered marketing platform ever created. Let's show you around your new command center.",
    icon: Sparkles,
    highlight: null,
  },
  {
    title: "Made with ❤️ by an Underdog",
    description: "I'm Ashad. I built this tool from my bedroom in Jaipur after 35+ failed attempts. ViralAgent.one is my soul in code. I want you to win, because when the underdog wins, the world changes.",
    icon: Play,
    highlight: null,
  },
  {
    title: "Your Trend Radar",
    description: "Discover viral opportunities before they explode. Our AI scans millions of posts across all platforms to find trends with 90%+ accuracy.",
    icon: TrendingUp,
    highlight: "trends",
  },
  {
    title: "AI Content Factory",
    description: "Generate viral scripts, videos, and posts in seconds. From trend analysis to published content - all automated.",
    icon: Sparkles,
    highlight: "content",
  },
  {
    title: "Lead Hunter Engine",
    description: "Automated B2B prospecting that finds and nurtures high-value leads 24/7. Your personal sales army.",
    icon: Users,
    highlight: "leads",
  },
  {
    title: "Growth Analytics",
    description: "TradingView-style performance tracking. Watch your viral coefficient grow in real-time with stunning visualizations.",
    icon: BarChart3,
    highlight: "analytics",
  },
  {
    title: "Your Journey Begins",
    description: "Every billionaire was once an underdog. Every revolution started with one person. You're not just using a tool - you're joining a movement. Let's create something legendary together.",
    icon: Play,
    highlight: null,
  },
];

const OnboardingTour = ({ isOpen, onClose }: OnboardingTourProps) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [hasCompleted, setHasCompleted] = useState(false);

  useEffect(() => {
    const completed = localStorage.getItem('viral-agent-onboarding-completed');
    if (completed) {
      setHasCompleted(true);
    }
  }, []);

  const nextStep = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      completeTour();
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const completeTour = () => {
    localStorage.setItem('viral-agent-onboarding-completed', 'true');
    setHasCompleted(true);
    onClose();
  };

  const skipTour = () => {
    localStorage.setItem('viral-agent-onboarding-completed', 'true');
    setHasCompleted(true);
    onClose();
  };

  if (!isOpen || hasCompleted) return null;

  const currentStepData = steps[currentStep];
  const IconComponent = currentStepData.icon;

  return (
    <div>
      <style>{`
        @keyframes pulse-glow {
          0% {
            box-shadow: 0 0 20px rgba(57, 255, 20, 0.5), 0 0 40px rgba(57, 255, 20, 0.3), 0 0 60px rgba(57, 255, 20, 0.1);
          }
          100% {
            box-shadow: 0 0 30px rgba(57, 255, 20, 0.8), 0 0 60px rgba(57, 255, 20, 0.5), 0 0 90px rgba(57, 255, 20, 0.2);
          }
        }
      `}</style>
      <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm"
        onClick={onClose}
      >
        <div className="flex items-center justify-center min-h-screen p-4">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="glass-card max-w-2xl w-full p-8 relative"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              onClick={skipTour}
              className="absolute top-4 right-4 text-muted-foreground hover:text-foreground transition-colors"
            >
              <X size={24} />
            </button>

            {/* Progress Bar */}
            <div className="mb-8">
              <div className="flex justify-between text-sm text-muted-foreground mb-2">
                <span>Step {currentStep + 1} of {steps.length}</span>
                <span>{Math.round(((currentStep + 1) / steps.length) * 100)}% Complete</span>
              </div>
              <div className="w-full bg-muted rounded-full h-2">
                <motion.div
                  className="bg-primary h-2 rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
                  transition={{ duration: 0.5 }}
                />
              </div>
            </div>

            {/* Step Content */}
            <div className="text-center mb-8">
              <motion.div
                key={currentStep}
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -20, opacity: 0 }}
                transition={{ duration: 0.3 }}
              >
                {currentStep === 1 ? (
                  <>
                    <div
                      className="w-80 h-80 aspect-square rounded-full mx-auto mb-4 relative overflow-hidden animate-pulse"
                      style={{
                        boxShadow: '0 0 20px rgba(57, 255, 20, 0.5), 0 0 40px rgba(57, 255, 20, 0.3), 0 0 60px rgba(57, 255, 20, 0.1)',
                        animation: 'pulse-glow 2s ease-in-out infinite alternate'
                      }}
                    >
                      <img
                        src="/ashad.png"
                        alt="Ashad Khan - Founder"
                        className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-black/40 rounded-full"></div>
                    </div>
                    <p className="text-muted-foreground text-sm mb-6 max-w-lg mx-auto">
                      Meet Ashad, the visionary behind ViralAgent.one
                    </p>
                  </>
                ) : (
                  <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6">
                    <IconComponent size={32} className="text-primary" />
                  </div>
                )}

                <h2 className="text-2xl font-syne font-bold text-foreground mb-4">
                  {currentStepData.title}
                </h2>

                <p className="text-muted-foreground text-lg leading-relaxed max-w-lg mx-auto">
                  {currentStepData.description}
                </p>
              </motion.div>
            </div>

            {/* Navigation */}
            <div className="flex items-center justify-between">
              <button
                onClick={prevStep}
                disabled={currentStep === 0}
                className="flex items-center gap-2 px-6 py-3 rounded-xl glass hover:neon-border transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronLeft size={20} />
                <span>Previous</span>
              </button>

              <div className="flex gap-2">
                <button
                  onClick={skipTour}
                  className="px-6 py-3 text-muted-foreground hover:text-foreground transition-colors"
                >
                  Skip Tour
                </button>

                <button
                  onClick={nextStep}
                  className="btn-neon px-8 py-3 flex items-center gap-2"
                  style={{
                    backgroundColor: currentStep === 1 ? '#39FF14' : undefined,
                    color: currentStep === 1 ? 'black' : undefined
                  }}
                >
                  <span>
                    {currentStep === steps.length - 1 ? 'Start My Journey' : 'Next'}
                  </span>
                  {currentStep < steps.length - 1 && <ChevronRight size={20} />}
                </button>
              </div>
            </div>

            {/* Step Indicators */}
            <div className="flex justify-center gap-2 mt-8">
              {steps.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentStep(index)}
                  className={`w-3 h-3 rounded-full transition-all duration-300 ${
                    index === currentStep
                      ? 'bg-primary scale-125'
                      : index < currentStep
                      ? 'bg-primary/50'
                      : 'bg-muted'
                  }`}
                />
              ))}
            </div>
          </motion.div>
        </div>
      </motion.div>
    </AnimatePresence>
    </div>
  );
};

export default OnboardingTour;
