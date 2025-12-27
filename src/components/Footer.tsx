import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, Heart } from 'lucide-react';

const Footer = () => {
  const footerLinks = {
    product: [
      { name: 'Features', href: '/#features' },
      { name: 'Pricing', href: '/#pricing' },
      { name: 'Dashboard', href: '/dashboard' },
      { name: 'API', href: '#' },
    ],
    company: [
      { name: 'About', href: '/#about' },
      { name: 'JV Partners', href: '/jv' },
      { name: 'Affiliate Program', href: '/affiliate' },
      { name: 'Contact', href: '/#contact' },
    ],
    legal: [
      { name: 'Privacy Policy', href: '/privacy' },
      { name: 'Terms of Service', href: '/terms' },
      { name: 'Income Disclaimer', href: '/disclaimer' },
    ],
  };

  return (
    <footer id="contact" className="border-t border-border bg-card/50">
      <div className="container-luxury section-padding">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12">
          {/* Brand Column */}
          <div className="lg:col-span-2">
            <Link to="/" className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center neon-glow">
                <span className="font-syne font-bold text-primary-foreground text-lg">V</span>
              </div>
              <span className="font-syne font-bold text-xl text-foreground">
                Viral Agent <span className="text-primary">One</span>
              </span>
            </Link>
            <p className="text-muted-foreground mb-6 max-w-sm">
              The autonomous AI marketing platform that replaces your entire marketing department. 
              Built for founders who want to scale without limits.
            </p>
            
            {/* Contact Info */}
            <div className="space-y-3">
              <a href="mailto:viralagentone@zohomail.in" className="flex items-center gap-3 text-muted-foreground hover:text-primary transition-colors">
                <Mail size={18} />
                <span>viralagentone@zohomail.in</span>
              </a>
              <a href="tel:+918306905495" className="flex items-center gap-3 text-muted-foreground hover:text-primary transition-colors">
                <Phone size={18} />
                <span>+91 8306905495</span>
              </a>
              <div className="flex items-start gap-3 text-muted-foreground">
                <MapPin size={18} className="mt-0.5 flex-shrink-0" />
                <span>Jaipur Jhotwara, Rajasthan, India</span>
              </div>
            </div>
          </div>

          {/* Product Links */}
          <div>
            <h4 className="font-syne font-semibold text-foreground mb-4">Product</h4>
            <ul className="space-y-3">
              {footerLinks.product.map((link) => (
                <li key={link.name}>
                  <Link to={link.href} className="text-muted-foreground hover:text-primary transition-colors">
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company Links */}
          <div>
            <h4 className="font-syne font-semibold text-foreground mb-4">Company</h4>
            <ul className="space-y-3">
              {footerLinks.company.map((link) => (
                <li key={link.name}>
                  <Link to={link.href} className="text-muted-foreground hover:text-primary transition-colors">
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal Links */}
          <div>
            <h4 className="font-syne font-semibold text-foreground mb-4">Legal</h4>
            <ul className="space-y-3">
              {footerLinks.legal.map((link) => (
                <li key={link.name}>
                  <Link to={link.href} className="text-muted-foreground hover:text-primary transition-colors">
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-16 pt-8 border-t border-border flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-muted-foreground text-sm flex items-center gap-2">
            Made with <Heart size={14} className="text-primary fill-primary" /> by an Underdog
          </p>
          <p className="text-muted-foreground text-sm">
            © 2026 Viral Agent One — Leading the AI Revolution
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
