import { motion } from 'framer-motion';
import { Mail, Phone, MapPin, Send, Clock, MessageSquare } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

const Contact = () => {
  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      <Navbar />

      <main className="pt-32 pb-24">
        <div className="container-luxury">
          {/* Hero Section */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <div className="inline-flex items-center gap-2 glass-card px-6 py-3 mb-6 neon-border">
              <MessageSquare size={20} className="text-primary" />
              <span className="text-primary font-bold">GET IN TOUCH</span>
            </div>
            <h1 className="font-syne font-bold text-4xl md:text-5xl text-foreground mb-6">
              Let's Build Something <span className="text-primary">Amazing</span>
            </h1>
            <p className="text-muted-foreground text-xl max-w-2xl mx-auto">
              Have questions about Viral Agent One? Want to partner with us?
              We're here to help you succeed.
            </p>
          </motion.div>

          {/* Contact Info Cards */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16"
          >
            <div className="glass-card p-8 text-center hover:neon-border transition-all duration-500">
              <Mail size={32} className="text-primary mx-auto mb-4" />
              <h3 className="font-syne font-bold text-lg text-foreground mb-2">Email Us</h3>
              <p className="text-muted-foreground mb-4">Get in touch via email</p>
              <a
                href="mailto:viralagentone@zohomail.in"
                className="text-primary hover:text-primary/80 transition-colors font-medium"
              >
                viralagentone@zohomail.in
              </a>
            </div>

            <div className="glass-card p-8 text-center hover:neon-border transition-all duration-500">
              <Phone size={32} className="text-primary mx-auto mb-4" />
              <h3 className="font-syne font-bold text-lg text-foreground mb-2">Call Us</h3>
              <p className="text-muted-foreground mb-4">Speak directly with our team</p>
              <a
                href="tel:+918306905495"
                className="text-primary hover:text-primary/80 transition-colors font-medium"
              >
                +91 8306905495
              </a>
            </div>

            <div className="glass-card p-8 text-center hover:neon-border transition-all duration-500">
              <MapPin size={32} className="text-primary mx-auto mb-4" />
              <h3 className="font-syne font-bold text-lg text-foreground mb-2">Visit Us</h3>
              <p className="text-muted-foreground mb-4">Our office location</p>
              <span className="text-foreground font-medium">
                Jaipur Jhotwara<br />
                Rajasthan, India
              </span>
            </div>
          </motion.div>

          {/* Contact Form */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="max-w-2xl mx-auto"
          >
            <div className="glass-card p-8 md:p-12 neon-border">
              <h2 className="font-syne font-bold text-2xl text-foreground mb-8 text-center">
                Send us a Message
              </h2>

              <form className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-muted-foreground mb-2">
                      First Name
                    </label>
                    <input
                      type="text"
                      className="w-full glass px-4 py-3 rounded-xl border border-border focus:border-primary focus:outline-none transition-colors"
                      placeholder="John"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-muted-foreground mb-2">
                      Last Name
                    </label>
                    <input
                      type="text"
                      className="w-full glass px-4 py-3 rounded-xl border border-border focus:border-primary focus:outline-none transition-colors"
                      placeholder="Doe"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-muted-foreground mb-2">
                    Email Address
                  </label>
                  <input
                    type="email"
                    className="w-full glass px-4 py-3 rounded-xl border border-border focus:border-primary focus:outline-none transition-colors"
                    placeholder="john@example.com"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-muted-foreground mb-2">
                    Subject
                  </label>
                  <input
                    type="text"
                    className="w-full glass px-4 py-3 rounded-xl border border-border focus:border-primary focus:outline-none transition-colors"
                    placeholder="How can we help you?"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-muted-foreground mb-2">
                    Message
                  </label>
                  <textarea
                    rows={6}
                    className="w-full glass px-4 py-3 rounded-xl border border-border focus:border-primary focus:outline-none transition-colors resize-none"
                    placeholder="Tell us about your inquiry..."
                  />
                </div>

                <button
                  type="submit"
                  className="btn-neon w-full py-4 flex items-center justify-center gap-2 group"
                >
                  <Send size={20} />
                  <span>Send Message</span>
                </button>
              </form>
            </div>
          </motion.div>

          {/* Additional Info */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="mt-16 text-center"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
              <div className="glass-card p-6">
                <Clock size={24} className="text-primary mx-auto mb-4" />
                <h3 className="font-syne font-bold text-lg text-foreground mb-2">Response Time</h3>
                <p className="text-muted-foreground">We typically respond within 24 hours during business days.</p>
              </div>

              <div className="glass-card p-6">
                <MessageSquare size={24} className="text-primary mx-auto mb-4" />
                <h3 className="font-syne font-bold text-lg text-foreground mb-2">Support Hours</h3>
                <p className="text-muted-foreground">Monday - Friday: 9 AM - 6 PM IST<br />Weekend: Emergency support only</p>
              </div>
            </div>
          </motion.div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Contact;
