import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';
import OptimizedImage from '@/components/OptimizedImage';

const FounderSection = () => {
  return (
    <section id="underdog-pledge" className="section-padding relative overflow-hidden">
      <div className="absolute inset-0 gradient-mesh opacity-40" />

      <div className="container-luxury relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="max-w-6xl mx-auto"
        >
          {/* Deep Black Glass Card */}
          <div className="glass-card p-8 md:p-12 lg:p-16 neon-border bg-[hsl(0_0%_3%)] border-[hsl(var(--primary)/0.3)]">
            <div className="flex flex-col lg:flex-row items-center gap-8 lg:gap-12">
              {/* Founder Image with Pulsing Glow */}
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="flex-shrink-0"
              >
                <div className="relative w-40 h-40 md:w-48 md:h-48 rounded-full overflow-hidden border-4 border-primary/50 animate-glow-pulse">
                  <OptimizedImage
                    src="/ashad.png"
                    alt="Ashad Ali - Founder of Viral Agent One"
                    className="w-full h-full object-cover"
                    width={192}
                    height={192}
                  />
                  <div className="absolute inset-0 rounded-full border-2 border-primary/30 animate-glow-pulse" style={{ animationDelay: '1s' }} />
                </div>
              </motion.div>

              {/* Content */}
              <div className="text-center lg:text-left flex-1">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: 0.3 }}
                >
                  <span className="inline-flex items-center gap-2 text-primary text-sm font-semibold mb-4">
                    <Heart size={16} className="fill-primary" />
                    THE UNDERDOG'S PLEDGE
                  </span>
                  <h2 className="font-syne font-bold text-2xl md:text-3xl lg:text-4xl text-foreground mb-6">
                    Made with ❤️ by an Underdog.
                  </h2>
                </motion.div>

                <motion.p
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: 0.4 }}
                  className="text-muted-foreground text-lg leading-relaxed mb-8 max-w-3xl"
                >
                  I am Ashad Ali. I am 21 years old, currently in 10th grade, and I have failed more times than I can count. I've launched 28+ businesses, managed 15 Instagram and 22 TikTok pages, and tested dozens of products on JVZoo and Clickbank. For years, I saw nothing but "Inactive" stores and "Zero" sales.
                  <br /><br />
                  Beyond the business, I've been through the darkest nights. Two years ago, I watched the love of my life get married right below my house while I stood broken and alone. But I remembered her last words: "You are a good person, don't destroy yourself after I'm gone."
                  <br /><br />
                  Viral Agent One is my comeback. It is the result of every failure, every tear, and every sleepless night. I didn't build this with a team of 1000 employees; I built it with AI and a burning desire to prove that an underdog from Jaipur can change the world.
                </motion.p>

                {/* Failure Map */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: 0.5 }}
                  className="flex flex-wrap justify-center lg:justify-start gap-2 mb-8"
                >
                  {[
                    "Shopify Stores",
                    "22 TikTok Pages",
                    "Clickbank",
                    "Watch Business",
                    "Perfume Brand",
                    "Skin Care",
                    "Trading",
                    "35+ Product Launches",
                    "10th Grade Founder"
                  ].map((item, index) => (
                    <motion.span
                      key={item}
                      initial={{ opacity: 0, scale: 0.8 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.4, delay: 0.6 + index * 0.1 }}
                      className="px-3 py-1 bg-primary/10 text-primary text-sm rounded-full border border-primary/20 hover:bg-primary/20 transition-colors"
                    >
                      {item}
                    </motion.span>
                  ))}
                </motion.div>

                {/* Handwritten Signature */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: 0.8 }}
                  className="text-right"
                >
                  <p className="font-handwritten text-2xl md:text-3xl text-primary italic">
                    Ashad Ali - The Underdog CEO
                  </p>
                </motion.div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default FounderSection;
