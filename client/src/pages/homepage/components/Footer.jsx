import React from 'react';
import Icon from '../../../components/AppIcon';

const Footer = () => {
  const currentYear = new Date()?.getFullYear();

  const footerLinks = {
    services: [
      { name: 'Water Services', href: '#' },
      { name: 'Electricity', href: '#' },
      { name: 'Gas Services', href: '#' },
      { name: 'Sanitation', href: '#' },
      { name: 'Government Documents', href: '#' },
      { name: 'Other Facilities', href: '#' }
    ],
    support: [
      { name: 'Help Center', href: '#' },
      { name: 'Contact Us', href: '#' },
      { name: 'User Guide', href: '#' },
      { name: 'FAQ', href: '#' },
      { name: 'System Status', href: '#' }
    ],
    legal: [
      { name: 'Privacy Policy', href: '#' },
      { name: 'Terms of Service', href: '#' },
      { name: 'Cookie Policy', href: '#' },
      { name: 'Accessibility', href: '#' },
      { name: 'RTI Act', href: '#' }
    ],
    government: [
      { name: 'Digital India', href: '#' },
      { name: 'MyGov Portal', href: '#' },
      { name: 'India.gov.in', href: '#' },
      { name: 'National Portal', href: '#' },
      { name: 'Grievance Portal', href: '#' }
    ]
  };

  const socialLinks = [
    { name: 'Twitter', icon: 'Twitter', href: '#' },
    { name: 'Facebook', icon: 'Facebook', href: '#' },
    { name: 'LinkedIn', icon: 'Linkedin', href: '#' },
    { name: 'YouTube', icon: 'Youtube', href: '#' }
  ];

  return (
    <footer className="bg-card border-t border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main Footer Content */}
        <div className="py-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
            {/* Brand Section */}
            <div className="lg:col-span-1">
              <div className="flex items-center space-x-3 mb-4">
                <div className="flex items-center justify-center w-10 h-10 bg-primary rounded-lg">
                  <Icon name="Bot" size={24} color="white" />
                </div>
                <div className="flex flex-col">
                  <span className="text-xl font-semibold text-foreground">GRAMIBOT</span>
                  <span className="text-xs text-muted-foreground">Government Services AI</span>
                </div>
              </div>
              <p className="text-sm text-muted-foreground mb-4">
                Simplifying government services through AI-powered assistance for all citizens of India.
              </p>
              
              {/* Social Links */}
              
            </div>
            
            
            {/* Services Links */}
            <div>
              <h3 className="text-sm font-semibold text-foreground mb-4">Services</h3>
              <ul className="space-y-2">
                {footerLinks?.services?.map((link) => (
                  <li key={link?.name}>
                    <a
                      href={link?.href}
                      className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {link?.name}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            
            {/* Support Links */}
            <div>
              <h3 className="text-sm font-semibold text-foreground mb-4">Support</h3>
              <ul className="space-y-2">
                {footerLinks?.support?.map((link) => (
                  <li key={link?.name}>
                    <a
                      href={link?.href}
                      className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {link?.name}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            
            {/* Legal Links */}
            <div>
              <h3 className="text-sm font-semibold text-foreground mb-4">Legal</h3>
              <ul className="space-y-2">
                {footerLinks?.legal?.map((link) => (
                  <li key={link?.name}>
                    <a
                      href={link?.href}
                      className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {link?.name}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            
            {/* Government Links */}
            <div>
              <h3 className="text-sm font-semibold text-foreground mb-4">Government</h3>
              <ul className="space-y-2">
                {footerLinks?.government?.map((link) => (
                  <li key={link?.name}>
                    <a
                      href={link?.href}
                      className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {link?.name}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
        
        {/* Bottom Footer */}
        <div className="border-t border-border py-6">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <div className="flex items-center space-x-6">
              <p className="text-sm text-muted-foreground">
                © {currentYear} GRAMIBOT. All rights reserved.
              </p>
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-1">
                  {/* <Icon name="Shield" size={14} className="text-success" /> */}
                  {/* <span className="text-xs text-muted-foreground">SSL Secured</span> */}
                </div>
                <div className="flex items-center space-x-1">
                  {/* <Icon name="Award" size={14} className="text-success" /> */}
                  {/* <span className="text-xs text-muted-foreground">Government Certified</span> */}
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-x-4 text-xs text-muted-foreground">
              <span>Made with ❤️ for Digital India</span>
              <div className="flex items-center space-x-1">
                <Icon name="MapPin" size={12} />
                <span>TAMIL NADU, India</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;