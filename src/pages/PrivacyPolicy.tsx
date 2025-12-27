import { motion } from 'framer-motion';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

const PrivacyPolicy = () => {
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
              Privacy Policy
            </h1>
            <p className="text-muted-foreground mb-8">
              Last updated: December 26, 2024
            </p>

            <div className="glass-card p-8 md:p-12 space-y-8">
              <section>
                <h2 className="font-syne font-bold text-xl text-foreground mb-4">1. Introduction</h2>
                <p className="text-muted-foreground leading-relaxed">
                  Viral Agent One ("we," "our," or "us") respects your privacy and is committed to protecting your personal data. This privacy policy explains how we collect, use, and safeguard your information when you use our AI marketing platform.
                </p>
              </section>

              <section>
                <h2 className="font-syne font-bold text-xl text-foreground mb-4">2. Information We Collect</h2>
                <p className="text-muted-foreground leading-relaxed mb-4">We collect the following types of information:</p>
                <ul className="list-disc list-inside text-muted-foreground space-y-2 ml-4">
                  <li>Personal identification information (name, email address, phone number)</li>
                  <li>Billing and payment information</li>
                  <li>Usage data and analytics</li>
                  <li>Content you create using our platform</li>
                  <li>Social media account connections</li>
                </ul>
              </section>

              <section>
                <h2 className="font-syne font-bold text-xl text-foreground mb-4">3. How We Use Your Information</h2>
                <p className="text-muted-foreground leading-relaxed mb-4">Your information is used to:</p>
                <ul className="list-disc list-inside text-muted-foreground space-y-2 ml-4">
                  <li>Provide and maintain our AI marketing services</li>
                  <li>Process transactions and send related information</li>
                  <li>Improve and personalize your experience</li>
                  <li>Communicate with you about updates and promotions</li>
                  <li>Ensure platform security and prevent fraud</li>
                </ul>
              </section>

              <section>
                <h2 className="font-syne font-bold text-xl text-foreground mb-4">4. Data Security</h2>
                <p className="text-muted-foreground leading-relaxed">
                  We implement industry-standard security measures including encryption, secure servers, and regular security audits to protect your personal information. However, no method of transmission over the Internet is 100% secure.
                </p>
              </section>

              <section>
                <h2 className="font-syne font-bold text-xl text-foreground mb-4">5. Third-Party Services</h2>
                <p className="text-muted-foreground leading-relaxed">
                  Our platform integrates with third-party services like social media platforms, payment processors, and analytics providers. Each service has its own privacy policy governing the use of your information.
                </p>
              </section>

              <section>
                <h2 className="font-syne font-bold text-xl text-foreground mb-4">6. Your Rights</h2>
                <p className="text-muted-foreground leading-relaxed mb-4">You have the right to:</p>
                <ul className="list-disc list-inside text-muted-foreground space-y-2 ml-4">
                  <li>Access your personal data</li>
                  <li>Request correction of inaccurate data</li>
                  <li>Request deletion of your data</li>
                  <li>Opt-out of marketing communications</li>
                  <li>Data portability</li>
                </ul>
              </section>

              <section>
                <h2 className="font-syne font-bold text-xl text-foreground mb-4">7. Contact Us</h2>
                <p className="text-muted-foreground leading-relaxed">
                  For any questions about this Privacy Policy, please contact us at:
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

export default PrivacyPolicy;
