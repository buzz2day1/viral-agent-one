import { motion } from 'framer-motion';
import { Radar, Factory, Target, Share2 } from 'lucide-react';

const features = [
  {
    icon: Radar,
    title: 'Trend Radar',
    description: 'Scans TikTok, X (Twitter), and Google in real-time to detect viral opportunities before they peak. Never miss a trending topic again.',
    span: 'col-span-1 md:col-span-2 lg:col-span-1',
    gradient: 'from-primary/20 to-transparent',
  },
  {
    icon: Factory,
    title: 'Content Factory',
    description: 'Generates viral scripts, AI voiceovers, and complete videos automatically. From idea to finished content in minutes, not hours.',
    span: 'col-span-1 md:col-span-2 lg:col-span-1',
    gradient: 'from-primary/15 to-transparent',
  },
  {
    icon: Target,
    title: 'Lead Hunter',
    description: 'Autonomous B2B lead generation that finds, qualifies, and nurtures prospects. Sales outreach on autopilot with AI personalization.',
    span: 'col-span-1 md:col-span-2 lg:col-span-1',
    gradient: 'from-primary/20 to-transparent',
  },
  {
    icon: Share2,
    title: 'Omnichannel Distribution',
    description: 'One-click publishing to TikTok, YouTube, Instagram, X, LinkedIn, and more. Schedule, optimize, and analyze across all platforms.',
    span: 'col-span-1 md:col-span-2 lg:col-span-1',
    gradient: 'from-primary/15 to-transparent',
  },
];

const BentoGrid = () => {
  return (
    <section id="features" className="section-padding relative overflow-hidden">
      <div className="absolute inset-0 gradient-mesh opacity-50" />
      
      <div className="container-luxury relative z-10">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <span className="inline-block text-primary text-sm font-semibold tracking-wider uppercase mb-4">
            The 4 Engines of Growth
          </span>
          <h2 className="font-syne font-bold text-3xl md:text-4xl lg:text-5xl text-foreground mb-6">
            Your Autonomous Marketing Stack
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
            Four powerful AI engines working in perfect harmony to discover, create, 
            capture, and distribute — all without human intervention.
          </p>
        </motion.div>

        {/* Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: index * 0.15 }}
              className={`glass-card p-8 group hover:neon-border transition-all duration-500 ${feature.span}`}
            >
              {/* Icon */}
              <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mb-6 group-hover:bg-primary/20 transition-colors duration-300">
                <feature.icon size={28} className="text-primary" />
              </div>

              {/* Content */}
              <h3 className="font-syne font-bold text-xl text-foreground mb-4 group-hover:text-primary transition-colors duration-300">
                {feature.title}
              </h3>
              <p className="text-muted-foreground leading-relaxed">
                {feature.description}
              </p>

              {/* Hover Gradient */}
              <div className={`absolute inset-0 bg-gradient-to-br ${feature.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl pointer-events-none`} />
            </motion.div>
          ))}
        </div>

        {/* Bottom Feature Highlight */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="mt-12 glass-card p-8 md:p-12 text-center neon-border"
        >
          <div className="max-w-3xl mx-auto">
            <h3 className="font-syne font-bold text-2xl md:text-3xl text-foreground mb-4">
              All Four Engines. <span className="text-primary">One Dashboard.</span>
            </h3>
            <p className="text-muted-foreground text-lg mb-8">
              No more juggling 10 different tools. Viral Agent One unifies everything 
              into a single command center where AI handles the execution while you focus on strategy.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4 text-sm text-muted-foreground">
              {['TikTok', 'YouTube', 'Instagram', 'X/Twitter', 'LinkedIn', 'Google Trends'].map((platform) => (
                <span key={platform} className="glass px-4 py-2">
                  {platform}
                </span>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default BentoGrid;
