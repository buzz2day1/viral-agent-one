import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  DollarSign,
  TrendingUp,
  Gift,
  Users,
  ArrowRight,
  Copy,
  CheckCircle,
  Rocket,
  Star,
  Zap,
} from 'lucide-react';
import { useState } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

const funnelSteps = [
  { name: 'Starter', price: 39, commission: 11.70, color: 'from-blue-500 to-blue-600' },
  { name: 'Unlimited', price: 67, commission: 20.10, color: 'from-primary to-primary/80' },
  { name: 'Agency', price: 97, commission: 29.10, color: 'from-purple-500 to-purple-600' },
  { name: 'White Label', price: 197, commission: 59.10, color: 'from-yellow-500 to-yellow-600' },
];

const prizes = [
  { position: '1st', prize: '$5,000 Cash', icon: '🥇' },
  { position: '2nd', prize: '$2,500 Cash', icon: '🥈' },
  { position: '3rd', prize: '$1,000 Cash', icon: '🥉' },
  { position: 'Top 10', prize: 'MacBook Pro', icon: '💻' },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0 },
};

const JVPage = () => {
  const [copied, setCopied] = useState(false);
  const affiliateLink = 'https://jvzoo.com/c/viralagentone/YOUR_ID';

  const copyLink = () => {
    navigator.clipboard.writeText(affiliateLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      <Navbar />

      <main>
        {/* Hero Section */}
        <section className="relative min-h-[80vh] flex items-center justify-center pt-24 pb-16 overflow-hidden">
          <div className="absolute inset-0 gradient-mesh" />
          <div className="absolute inset-0 grid-pattern opacity-30" />

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="container-luxury relative z-10 text-center"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="inline-flex items-center gap-2 glass-card px-6 py-3 mb-8 neon-border"
            >
              <DollarSign size={20} className="text-primary" />
              <span className="text-primary font-bold text-lg">30% COMMISSION</span>
              <span className="text-foreground">On Every Sale</span>
            </motion.div>

            <h1 className="font-syne font-bold text-4xl md:text-6xl lg:text-7xl text-foreground mb-6">
              Promote The Future of
              <br />
              <span className="text-primary neon-text">AI Marketing</span>
            </h1>

            <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-10">
              Join the elite network of affiliates promoting Viral Agent One.
              Earn up to <span className="text-primary font-bold">$59.10 per sale</span> with our
              high-converting funnel.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <a
                href="https://jvzoo.com/affiliates"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-neon flex items-center gap-2 group"
              >
                <Rocket size={20} />
                <span>Get Your JVZoo Link</span>
                <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
              </a>
              <button onClick={copyLink} className="btn-glass flex items-center gap-2">
                {copied ? <CheckCircle size={20} className="text-primary" /> : <Copy size={20} />}
                <span>{copied ? 'Copied!' : 'Copy Demo Link'}</span>
              </button>
            </div>
          </motion.div>
        </section>

        {/* Funnel Breakdown */}
        <section className="section-padding relative">
          <div className="container-luxury">
            <motion.div
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="text-center mb-16"
            >
              <motion.span variants={itemVariants} className="text-primary text-sm font-semibold uppercase tracking-wider">
                High-Converting Funnel
              </motion.span>
              <motion.h2 variants={itemVariants} className="font-syne font-bold text-3xl md:text-5xl text-foreground mt-4 mb-6">
                Maximize Your Earnings
              </motion.h2>
              <motion.p variants={itemVariants} className="text-muted-foreground max-w-2xl mx-auto">
                Our proven funnel converts cold traffic into paying customers.
                You earn 30% on every tier upgrade.
              </motion.p>
            </motion.div>

            <motion.div
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
            >
              {funnelSteps.map((step, index) => (
                <motion.div
                  key={step.name}
                  variants={itemVariants}
                  whileHover={{ scale: 1.05, y: -10 }}
                  className="glass-card p-6 text-center relative overflow-hidden group"
                >
                  <div className={`absolute inset-0 bg-gradient-to-br ${step.color} opacity-0 group-hover:opacity-10 transition-opacity duration-500`} />
                  <div className="relative z-10">
                    <div className="text-sm text-muted-foreground mb-2">Step {index + 1}</div>
                    <h3 className="font-syne font-bold text-xl text-foreground mb-4">{step.name}</h3>
                    <div className="text-3xl font-bold text-foreground mb-2">${step.price}</div>
                    <div className="glass px-4 py-2 rounded-full inline-block">
                      <span className="text-primary font-bold">+${step.commission.toFixed(2)}</span>
                      <span className="text-muted-foreground text-sm ml-1">commission</span>
                    </div>
                  </div>
                  {index < funnelSteps.length - 1 && (
                    <div className="hidden lg:block absolute -right-4 top-1/2 -translate-y-1/2 z-20">
                      <ArrowRight size={24} className="text-primary" />
                    </div>
                  )}
                </motion.div>
              ))}
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mt-12"
            >
              <div className="glass-card p-8 neon-border inline-block">
                <p className="text-muted-foreground mb-2">Maximum Earnings Per Customer</p>
                <p className="font-syne font-bold text-5xl text-primary neon-text">
                  ${(11.70 + 20.10 + 29.10 + 59.10).toFixed(2)}
                </p>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Prize Pool */}
        <section className="section-padding relative bg-card/30">
          <div className="container-luxury">
            <motion.div
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="text-center mb-16"
            >
              <motion.span variants={itemVariants} className="text-primary text-sm font-semibold uppercase tracking-wider flex items-center justify-center gap-2">
                <Gift size={18} />
                Launch Contest
              </motion.span>
              <motion.h2 variants={itemVariants} className="font-syne font-bold text-3xl md:text-5xl text-foreground mt-4 mb-6">
                $10,000+ Prize Pool
              </motion.h2>
            </motion.div>

            <motion.div
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="grid grid-cols-2 md:grid-cols-4 gap-6"
            >
              {prizes.map((prize, index) => (
                <motion.div
                  key={prize.position}
                  variants={itemVariants}
                  whileHover={{ scale: 1.05 }}
                  className="glass-card p-6 text-center hover:neon-border transition-all duration-500"
                >
                  <div className="text-4xl mb-4">{prize.icon}</div>
                  <div className="font-syne font-bold text-lg text-foreground mb-2">{prize.position}</div>
                  <div className="text-primary font-bold">{prize.prize}</div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* Affiliate Resources */}
        <section className="section-padding">
          <div className="container-luxury">
            <motion.div
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
            >
              <motion.div variants={itemVariants} className="text-center mb-16">
                <span className="text-primary text-sm font-semibold uppercase tracking-wider">
                  Marketing Assets
                </span>
                <h2 className="font-syne font-bold text-3xl md:text-5xl text-foreground mt-4 mb-6">
                  Affiliate Resources
                </h2>
                <p className="text-muted-foreground max-w-2xl mx-auto">
                  Download high-converting banners, email swipes, and promotional materials.
                </p>
              </motion.div>

            <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                  {
                    name: 'Banner Pack',
                    icon: '📊',
                    description: 'High-converting marketing banners',
                    type: 'banner_pack',
                    count: 3
                  },
                  {
                    name: 'Email Swipes',
                    icon: '📧',
                    description: 'Proven email templates & copy',
                    type: 'email_swipe',
                    count: 5
                  },
                  {
                    name: 'Social Media Kit',
                    icon: '📱',
                    description: 'Posts, captions & content templates',
                    type: 'social_media_kit',
                    count: 8
                  }
                ].map((resource) => (
                  <div key={resource.name} className="glass-card p-8 text-center hover:neon-border transition-all duration-500">
                    <div className="aspect-video bg-gradient-to-br from-primary/20 to-primary/5 rounded-xl mb-4 flex items-center justify-center text-4xl">
                      {resource.icon}
                    </div>
                    <h3 className="font-syne font-bold text-lg text-foreground mb-2">{resource.name}</h3>
                    <p className="text-sm text-muted-foreground mb-2">{resource.description}</p>
                    <p className="text-xs text-primary mb-4">{resource.count} resources available</p>
                    <button className="btn-glass py-2 px-6">View Resources</button>
                  </div>
                ))}
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* CTA */}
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
                <h2 className="font-syne font-bold text-3xl md:text-4xl text-foreground mb-4">
                  Ready to Start Earning?
                </h2>
                <p className="text-muted-foreground max-w-xl mx-auto mb-8">
                  Join hundreds of affiliates already promoting Viral Agent One.
                  Get instant access to your affiliate link and start earning today.
                </p>
                <a
                  href="https://jvzoo.com/affiliates"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-neon inline-flex items-center gap-2"
                >
                  <Zap size={20} />
                  <span>Become an Affiliate Now</span>
                </a>
              </div>
            </motion.div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default JVPage;
