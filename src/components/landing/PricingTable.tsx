import { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';

const pricingPlans = [
  {
    name: 'Starter',
    monthlyPrice: 39,
    yearlyPrice: 390,
    description: 'Perfect for solopreneurs getting started with AI marketing.',
    features: [
      '1 Social Account per Platform',
      '50 AI-Generated Posts/Month',
      'Basic Trend Radar',
      'Email Support',
      'Content Scheduler',
    ],
    cta: 'Start Free Trial',
    popular: false,
  },
  {
    name: 'Unlimited',
    monthlyPrice: 67,
    yearlyPrice: 670,
    description: 'For growing businesses ready to scale their marketing.',
    features: [
      '5 Social Accounts per Platform',
      'Unlimited AI Content',
      'Advanced Trend Radar',
      'Lead Hunter (100 leads/mo)',
      'Priority Support',
      'Video Generation',
      'Analytics Dashboard',
    ],
    cta: 'Go Unlimited',
    popular: true,
  },
  {
    name: 'Agency',
    monthlyPrice: 97,
    yearlyPrice: 970,
    description: 'Manage multiple clients with white-label capabilities.',
    features: [
      '25 Social Accounts per Platform',
      'Unlimited Everything',
      'White-Label Reports',
      'Lead Hunter (500 leads/mo)',
      'Client Management',
      'API Access',
      'Dedicated Account Manager',
    ],
    cta: 'Scale Agency',
    popular: false,
  },
  {
    name: 'WhiteLabel',
    monthlyPrice: 197,
    yearlyPrice: 1970,
    description: 'Full reseller rights with your own branding.',
    features: [
      'Unlimited Everything',
      'Complete White-Label Solution',
      'Custom Domain',
      'Reseller License',
      'Lead Hunter (Unlimited)',
      'Custom Integrations',
      'SLA Guarantee',
      '24/7 VIP Support',
    ],
    cta: 'Get WhiteLabel',
    popular: false,
  },
];

const PricingTable = () => {
  const [isYearly, setIsYearly] = useState(false);

  return (
    <section id="pricing" className="section-padding relative overflow-hidden">
      <div className="absolute inset-0 gradient-mesh opacity-30" />
      
      <div className="container-luxury relative z-10">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <span className="inline-block text-primary text-sm font-semibold tracking-wider uppercase mb-4">
            Transparent Pricing
          </span>
          <h2 className="font-syne font-bold text-3xl md:text-4xl lg:text-5xl text-foreground mb-6">
            Invest in Your AI Workforce
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto text-lg mb-8">
            Choose the plan that matches your ambition. All plans include a 14-day free trial.
          </p>

          {/* Toggle */}
          <div className="inline-flex items-center gap-4 glass px-2 py-2 rounded-full">
            <button
              onClick={() => setIsYearly(false)}
              className={`px-6 py-2 rounded-full font-medium transition-all duration-300 ${
                !isYearly
                  ? 'bg-primary text-primary-foreground neon-glow'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Monthly
            </button>
            <button
              onClick={() => setIsYearly(true)}
              className={`px-6 py-2 rounded-full font-medium transition-all duration-300 flex items-center gap-2 ${
                isYearly
                  ? 'bg-primary text-primary-foreground neon-glow'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Yearly
              <span className="text-xs bg-background/20 px-2 py-0.5 rounded-full">Save 20%</span>
            </button>
          </div>
        </motion.div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {pricingPlans.map((plan, index) => (
            <motion.div
              key={plan.name}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className={`relative glass-card p-8 flex flex-col ${
                plan.popular ? 'neon-border' : ''
              }`}
            >
              {/* Popular Badge */}
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                  <span className="bg-primary text-primary-foreground text-xs font-bold px-4 py-1.5 rounded-full flex items-center gap-1 neon-glow">
                    <Zap size={12} />
                    MOST POPULAR
                  </span>
                </div>
              )}

              {/* Plan Name */}
              <h3 className="font-syne font-bold text-xl text-foreground mb-2">
                {plan.name}
              </h3>
              <p className="text-muted-foreground text-sm mb-6">
                {plan.description}
              </p>

              {/* Price */}
              <div className="mb-6">
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-syne font-bold text-foreground">
                    ${isYearly ? Math.round(plan.yearlyPrice / 12) : plan.monthlyPrice}
                  </span>
                  <span className="text-muted-foreground">/month</span>
                </div>
                {isYearly && (
                  <p className="text-primary text-sm mt-1">
                    Billed ${plan.yearlyPrice}/year
                  </p>
                )}
              </div>

              {/* Features */}
              <ul className="space-y-3 mb-8 flex-grow">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-3">
                    <Check size={18} className="text-primary mt-0.5 flex-shrink-0" />
                    <span className="text-muted-foreground text-sm">{feature}</span>
                  </li>
                ))}
              </ul>

              {/* CTA */}
              <Link
                to="/signup"
                className={`w-full py-4 rounded-xl font-semibold text-center transition-all duration-300 ${
                  plan.popular
                    ? 'btn-neon'
                    : 'glass border border-border hover:border-primary/50 hover:bg-primary/10'
                }`}
              >
                {plan.cta}
              </Link>
            </motion.div>
          ))}
        </div>

        {/* Guarantee */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="text-center mt-12"
        >
          <p className="text-muted-foreground">
            💰 <span className="text-foreground font-medium">30-Day Money-Back Guarantee</span> — No questions asked. Risk-free.
          </p>
        </motion.div>
      </div>
    </section>
  );
};

export default PricingTable;
