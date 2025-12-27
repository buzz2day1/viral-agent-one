import { motion } from 'framer-motion';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

const TermsOfService = () => {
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
            <h1 className="font-syne font-bold text-4xl md:text-5xl text-foreground mb-8">
              Terms of Service
            </h1>
            <p className="text-muted-foreground mb-8">
              Last updated: December 26, 2024
            </p>

            <div className="glass-card p-8 md:p-12 space-y-8">
              <section>
                <h2 className="font-syne font-bold text-xl text-foreground mb-4">1. Acceptance of Terms</h2>
                <p className="text-muted-foreground leading-relaxed">
                  By accessing or using Viral Agent One, you agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use our platform.
                </p>
              </section>

              <section>
                <h2 className="font-syne font-bold text-xl text-foreground mb-4">2. Description of Service</h2>
                <p className="text-muted-foreground leading-relaxed">
                  Viral Agent One is an AI-powered marketing automation platform that provides trend detection, content generation, lead capture, and multi-platform distribution services. We reserve the right to modify or discontinue any aspect of the service at any time.
                </p>
              </section>

              <section>
                <h2 className="font-syne font-bold text-xl text-foreground mb-4">3. User Accounts</h2>
                <p className="text-muted-foreground leading-relaxed mb-4">When creating an account, you agree to:</p>
                <ul className="list-disc list-inside text-muted-foreground space-y-2 ml-4">
                  <li>Provide accurate and complete information</li>
                  <li>Maintain the security of your account credentials</li>
                  <li>Accept responsibility for all activities under your account</li>
                  <li>Notify us immediately of any unauthorized access</li>
                </ul>
              </section>

              <section>
                <h2 className="font-syne font-bold text-xl text-foreground mb-4">4. Acceptable Use</h2>
                <p className="text-muted-foreground leading-relaxed mb-4">You agree NOT to use our platform to:</p>
                <ul className="list-disc list-inside text-muted-foreground space-y-2 ml-4">
                  <li>Violate any laws or regulations</li>
                  <li>Infringe on intellectual property rights</li>
                  <li>Distribute spam, malware, or harmful content</li>
                  <li>Harass, abuse, or harm others</li>
                  <li>Attempt to gain unauthorized access to our systems</li>
                </ul>
              </section>

              <section>
                <h2 className="font-syne font-bold text-xl text-foreground mb-4">5. Payment and Refunds</h2>
                <p className="text-muted-foreground leading-relaxed">
                  All payments are processed securely through our payment partners. We offer a 30-day money-back guarantee for first-time subscribers. Refund requests must be submitted within 30 days of initial purchase.
                </p>
              </section>

              <section>
                <h2 className="font-syne font-bold text-xl text-foreground mb-4">6. Intellectual Property</h2>
                <p className="text-muted-foreground leading-relaxed">
                  Content generated using our AI tools is owned by you, the user. However, Viral Agent One retains all rights to the underlying technology, algorithms, and platform infrastructure.
                </p>
              </section>

              <section>
                <h2 className="font-syne font-bold text-xl text-foreground mb-4">7. Limitation of Liability</h2>
                <p className="text-muted-foreground leading-relaxed">
                  Viral Agent One is provided "as is" without warranties of any kind. We are not liable for any indirect, incidental, or consequential damages arising from your use of the platform.
                </p>
              </section>

              <section>
                <h2 className="font-syne font-bold text-xl text-foreground mb-4">8. Contact Information</h2>
                <p className="text-muted-foreground leading-relaxed">
                  For questions about these Terms, contact us at:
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

export default TermsOfService;
