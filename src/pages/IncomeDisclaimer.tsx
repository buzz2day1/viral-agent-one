import { motion } from 'framer-motion';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { AlertTriangle } from 'lucide-react';

const IncomeDisclaimer = () => {
  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      <Navbar />

      <main className="pt-32 pb-24">
        <div className="container-luxury max-w-4xl">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="flex items-center gap-4 mb-8">
              <div className="w-12 h-12 rounded-xl bg-yellow-500/20 flex items-center justify-center">
                <AlertTriangle size={24} className="text-yellow-500" />
              </div>
              <h1 className="font-syne font-bold text-4xl md:text-5xl text-foreground">
                Income Disclaimer
              </h1>
            </div>
            <p className="text-muted-foreground mb-8">
              Last updated: December 26, 2024
            </p>

            <div className="glass-card p-8 md:p-12 space-y-8">
              <section>
                <h2 className="font-syne font-bold text-xl text-foreground mb-4">Important Notice</h2>
                <p className="text-muted-foreground leading-relaxed">
                  The income figures, results, and testimonials shown on this website are for illustrative purposes only. They should not be considered as typical, expected, or guaranteed results. Your individual results may vary.
                </p>
              </section>

              <section>
                <h2 className="font-syne font-bold text-xl text-foreground mb-4">No Guarantees</h2>
                <p className="text-muted-foreground leading-relaxed">
                  Viral Agent One does not guarantee that you will earn any specific amount of money using our platform. The success of your marketing campaigns depends on many factors including your industry, niche, effort, skills, and market conditions.
                </p>
              </section>

              <section>
                <h2 className="font-syne font-bold text-xl text-foreground mb-4">Effort Required</h2>
                <p className="text-muted-foreground leading-relaxed">
                  While our AI automation handles many tasks, successful marketing still requires strategic thinking, quality content, and consistent effort. The platform is a tool to enhance your marketing efforts, not a replacement for sound business practices.
                </p>
              </section>

              <section>
                <h2 className="font-syne font-bold text-xl text-foreground mb-4">Testimonials</h2>
                <p className="text-muted-foreground leading-relaxed">
                  Any testimonials or case studies presented represent exceptional results achieved by specific users. These results are not typical and should not be expected. Each person's experience will vary based on their unique circumstances.
                </p>
              </section>

              <section>
                <h2 className="font-syne font-bold text-xl text-foreground mb-4">Risk Acknowledgment</h2>
                <p className="text-muted-foreground leading-relaxed">
                  All business ventures involve risk. You should never invest more than you can afford to lose. We recommend consulting with a financial advisor before making any business decisions.
                </p>
              </section>

              <section>
                <h2 className="font-syne font-bold text-xl text-foreground mb-4">Affiliate Earnings</h2>
                <p className="text-muted-foreground leading-relaxed">
                  Affiliate commission percentages are accurate as stated. However, actual earnings depend on your ability to generate sales. Most affiliate marketers earn modest incomes. Exceptional results require exceptional effort and skill.
                </p>
              </section>

              <section className="border border-yellow-500/30 rounded-xl p-6 bg-yellow-500/5">
                <h2 className="font-syne font-bold text-xl text-yellow-500 mb-4">Summary</h2>
                <p className="text-muted-foreground leading-relaxed">
                  By using Viral Agent One, you acknowledge that there are no guaranteed income results. You understand that your success depends on your own efforts, skills, and circumstances. We provide the tools; you provide the work.
                </p>
              </section>

              <section>
                <h2 className="font-syne font-bold text-xl text-foreground mb-4">Contact Us</h2>
                <p className="text-muted-foreground leading-relaxed">
                  Questions about this disclaimer? Contact us:
                </p>
                <div className="mt-4 glass p-4 rounded-xl">
                  <p className="text-foreground">Email: viralagentone@zohomail.in</p>
                  <p className="text-foreground">Phone: +91 8306905495</p>
                  <p className="text-foreground">Address: Jaipur Jhotwara, Rajasthan, India</p>
                </div>
              </section>
            </div>
          </motion.div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default IncomeDisclaimer;
