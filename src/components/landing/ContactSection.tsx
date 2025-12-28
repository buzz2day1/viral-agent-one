import { motion } from 'framer-motion';
import { Mail, Phone, MapPin, Send, Clock, MessageSquare } from 'lucide-react';
import { Link } from 'react-router-dom';

const ContactSection = () => {
  return (
    <section id="contact" className="section-padding relative">
      <div className="container-luxury">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center gap-2 glass-card px-6 py-3 mb-6 neon-border">
            <MessageSquare size={20} className="text-primary" />
            <span className="text-primary font-bold">GET IN TOUCH</span>
          </div>
          <h2 className="font-syne font-bold text-3xl md:text-4xl text-foreground mb-6">
            Let's Build Something <span className="text-primary">Amazing</span>
          </h2>
          <p className="text-muted-foreground text-xl max-w-2xl mx-auto">
            Have questions about Viral Agent One? Want to partner with us?
            We're here to help you succeed.
          </p>
        </motion.div>

        {/* Contact Info Cards */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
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

        {/* CTA to Full Contact Page */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.4 }}
          className="text-center"
        >
          <div className="glass-card p-8 md:p-12 neon-border inline-block">
            <h3 className="font-syne font-bold text-2xl text-foreground mb-4">
              Need More Help?
            </h3>
            <p className="text-muted-foreground mb-6 max-w-xl">
              Visit our full contact page for detailed support information and to send us a message.
            </p>
            <Link to="/contact" className="btn-neon inline-flex items-center gap-2">
              <Send size={20} />
              <span>Go to Contact Page</span>
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default ContactSection;
