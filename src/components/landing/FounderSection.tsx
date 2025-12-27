import { motion } from 'framer-motion';
import { Heart, Rocket, Target } from 'lucide-react';

const FounderSection = () => {
  return (
    <section id="about" className="section-padding relative overflow-hidden">
      <div className="absolute inset-0 gradient-mesh opacity-40" />
      
      <div className="container-luxury relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="max-w-4xl mx-auto"
        >
          {/* Glass Card */}
          <div className="glass-card p-8 md:p-12 lg:p-16 neon-border">
            <div className="flex flex-col lg:flex-row items-center gap-8 lg:gap-12">
              {/* Avatar */}
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="flex-shrink-0"
              >
                <div className="w-32 h-32 md:w-40 md:h-40 rounded-full bg-gradient-to-br from-primary/30 to-primary/5 flex items-center justify-center neon-glow">
                  <span className="font-syne font-bold text-4xl md:text-5xl text-primary">AA</span>
                </div>
              </motion.div>

              {/* Content */}
              <div className="text-center lg:text-left">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: 0.3 }}
                >
                  <span className="inline-flex items-center gap-2 text-primary text-sm font-semibold mb-4">
                    <Heart size={16} className="fill-primary" />
                    FOUNDER'S PLEDGE
                  </span>
                  <h2 className="font-syne font-bold text-2xl md:text-3xl lg:text-4xl text-foreground mb-4">
                    Made with ❤️ by an Underdog
                  </h2>
                </motion.div>

                <motion.p
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: 0.4 }}
                  className="text-muted-foreground text-lg leading-relaxed mb-6"
                >
                  "I built Viral Agent One because I was tired of seeing small businesses 
                  struggle against corporations with unlimited marketing budgets. This is 
                  my weapon for the underdogs — an AI that levels the playing field. 
                  One AI. One vision. Infinite possibilities."
                </motion.p>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: 0.5 }}
                >
                  <p className="font-syne font-bold text-xl text-foreground mb-1">
                    Ashad Ali
                  </p>
                  <p className="text-muted-foreground">Founder & CEO, Viral Agent One</p>
                </motion.div>
              </div>
            </div>

            {/* Mission Points */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.6 }}
              className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-12 pt-12 border-t border-border"
            >
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Rocket size={24} className="text-primary" />
                </div>
                <div>
                  <h4 className="font-syne font-semibold text-foreground mb-2">The Mission</h4>
                  <p className="text-muted-foreground text-sm">
                    Democratize AI marketing so every entrepreneur can compete with Fortune 500 companies.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Target size={24} className="text-primary" />
                </div>
                <div>
                  <h4 className="font-syne font-semibold text-foreground mb-2">The Promise</h4>
                  <p className="text-muted-foreground text-sm">
                    Continuous innovation, transparent pricing, and relentless focus on your success.
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default FounderSection;
