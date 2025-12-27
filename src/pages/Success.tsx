import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Link, useSearchParams } from 'react-router-dom';
import {
  CheckCircle,
  Play,
  Star,
  ArrowRight,
  Zap,
  TrendingUp,
  Users,
  BarChart3,
  Gift,
} from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import OnboardingTour from '@/components/OnboardingTour';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0 },
};

const Success = () => {
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [searchParams] = useSearchParams();

  // Check if this is a JVZoo success redirect
  const isJVSuccess = searchParams.get('jv') === 'success';

  useEffect(() => {
    // Show onboarding after a brief delay
    const timer = setTimeout(() => {
      setShowOnboarding(true);
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      <Navbar />

      <main>
        {/* Hero Success Section */}
        <section className="relative min-h-[90vh] flex items-center justify-center pt-24 pb-16 overflow-hidden">
          <div className="absolute inset-0 gradient-mesh" />
          <div className="absolute inset-0 grid-pattern opacity-30" />

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8 }}
            className="container-luxury relative z-10 text-center"
          >
            {/* Success Icon */}
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.5, delay: 0.2, type: 'spring' }}
              className="w-24 h-24 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-8 neon-glow"
            >
              <CheckCircle size={48} className="text-primary" />
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="font-syne font-bold text-4xl md:text-6xl lg:text-7xl text-foreground mb-6"
            >
              Welcome to the
              <br />
              <span className="text-primary neon-text">Elite Circle</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.6 }}
              className="text-xl text-muted-foreground max-w-2xl mx-auto mb-10"
            >
              Congratulations! You've just unlocked the most advanced AI marketing platform on the planet.
              Your Viral Agent One account is now active and ready to transform your business.
            </motion.p>

            {/* Action Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.8 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4"
            >
              <Link to="/dashboard" className="btn-neon flex items-center gap-2 group">
                <Zap size={20} />
                <span>Enter Your Command Center</span>
                <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
              </Link>
              <button
                onClick={() => setShowOnboarding(true)}
                className="btn-glass flex items-center gap-2"
              >
                <Play size={20} />
                <span>Watch Welcome Tour</span>
              </button>
            </motion.div>

            {/* Stats */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 1 }}
              className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-16 max-w-4xl mx-auto"
            >
              {[
                { icon: TrendingUp, label: 'Trend Detection', value: '99.9% Accuracy' },
                { icon: Users, label: 'Lead Generation', value: '24/7 Active' },
                { icon: BarChart3, label: 'Analytics', value: 'Real-time' },
                { icon: Gift, label: 'Credits Included', value: '50 Free' },
              ].map((stat, index) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.5, delay: 1.2 + index * 0.1 }}
                  className="glass-card p-6 text-center"
                >
                  <stat.icon size={32} className="text-primary mx-auto mb-3" />
                  <div className="text-2xl font-syne font-bold text-foreground mb-1">{stat.value}</div>
                  <div className="text-sm text-muted-foreground">{stat.label}</div>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        </section>

        {/* Welcome Video Section */}
        <section className="section-padding">
          <div className="container-luxury">
            <motion.div
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="text-center mb-16"
            >
              <motion.span variants={itemVariants} className="text-primary text-sm font-semibold uppercase tracking-wider">
                Your Journey Begins
              </motion.span>
              <motion.h2 variants={itemVariants} className="font-syne font-bold text-3xl md:text-5xl text-foreground mt-4 mb-6">
                Watch Your Welcome Video
              </motion.h2>
              <motion.p variants={itemVariants} className="text-muted-foreground max-w-2xl mx-auto">
                This 5-minute video will introduce you to your Viral Agent One dashboard and show you how to get started with maximum impact.
              </motion.p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="max-w-4xl mx-auto"
            >
              <div className="aspect-video rounded-2xl overflow-hidden glass-card p-1">
                <div className="w-full h-full bg-gradient-to-br from-primary/20 to-primary/5 rounded-xl flex items-center justify-center relative">
                  {/* Mock video thumbnail */}
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent" />
                  <div className="relative z-10 text-center">
                    <div className="w-20 h-20 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-6 neon-glow">
                      <Play size={32} className="text-primary ml-1" />
                    </div>
                    <h3 className="font-syne font-bold text-2xl text-foreground mb-2">
                      Welcome to Viral Agent One
                    </h3>
                    <p className="text-muted-foreground mb-6">
                      5:32 • Product Tour & Getting Started Guide
                    </p>
                    <button className="btn-neon flex items-center gap-2 mx-auto">
                      <Play size={20} />
                      <span>Watch Now</span>
                    </button>
                  </div>

                  {/* Video progress bar */}
                  <div className="absolute bottom-4 left-4 right-4">
                    <div className="w-full bg-black/30 rounded-full h-1">
                      <div className="bg-primary h-1 rounded-full w-1/3" />
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Quick Start Guide */}
        <section className="section-padding bg-card/30">
          <div className="container-luxury">
            <motion.div
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="text-center mb-16"
            >
              <motion.span variants={itemVariants} className="text-primary text-sm font-semibold uppercase tracking-wider">
                Quick Start
              </motion.span>
              <motion.h2 variants={itemVariants} className="font-syne font-bold text-3xl md:text-5xl text-foreground mt-4 mb-6">
                Your First 5 Minutes
              </motion.h2>
            </motion.div>

            <motion.div
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="grid grid-cols-1 md:grid-cols-3 gap-8"
            >
              {[
                {
                  step: 1,
                  title: 'Connect Your APIs',
                  description: 'Go to Settings > API Keys and add your OpenAI, ElevenLabs, and other API keys for unlimited usage.',
                  icon: '🔑',
                },
                {
                  step: 2,
                  title: 'Scan for Trends',
                  description: 'Navigate to Trend Radar and click "Scan Now" to discover viral opportunities across all platforms.',
                  icon: '🎯',
                },
                {
                  step: 3,
                  title: 'Create Your First Video',
                  description: 'Select a trending topic, generate AI scripts, add voiceover, and publish to multiple platforms.',
                  icon: '🎬',
                },
              ].map((item, index) => (
                <motion.div
                  key={item.step}
                  variants={itemVariants}
                  className="glass-card p-8 text-center relative"
                >
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold text-sm">
                    {item.step}
                  </div>
                  <div className="text-4xl mb-4">{item.icon}</div>
                  <h3 className="font-syne font-bold text-xl text-foreground mb-4">{item.title}</h3>
                  <p className="text-muted-foreground">{item.description}</p>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* Affiliate CTA for JV Success */}
        {isJVSuccess && (
          <section className="section-padding">
            <div className="container-luxury">
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="glass-card p-12 text-center neon-border relative overflow-hidden"
              >
                <div className="absolute inset-0 gradient-mesh opacity-50" />
                <div className="relative z-10">
                  <div className="flex items-center justify-center gap-2 mb-4">
                    <Star size={24} className="text-primary" />
                    <span className="text-primary font-semibold">Affiliate Opportunity</span>
                  </div>
                  <h2 className="font-syne font-bold text-3xl text-foreground mb-4">
                    Earn 30% Commission Promoting Viral Agent One
                  </h2>
                  <p className="text-muted-foreground max-w-xl mx-auto mb-8">
                    Since you loved the product, why not share it with others? Join our affiliate program and earn up to $59.10 per sale.
                  </p>
                  <Link to="/jv" className="btn-neon inline-flex items-center gap-2">
                    <Gift size={20} />
                    <span>Become an Affiliate</span>
                  </Link>
                </div>
              </motion.div>
            </div>
          </section>
        )}

        {/* Final CTA */}
        <section className="section-padding">
          <div className="container-luxury">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center"
            >
              <Link to="/dashboard" className="btn-neon inline-flex items-center gap-2 text-xl py-4 px-8">
                <Zap size={24} />
                <span>Start Building Viral Content</span>
                <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
              </Link>
            </motion.div>
          </div>
        </section>
      </main>

      <Footer />

      {/* Onboarding Tour */}
      <OnboardingTour
        isOpen={showOnboarding}
        onClose={() => setShowOnboarding(false)}
      />
    </div>
  );
};

export default Success;
