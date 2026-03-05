import Link from 'next/link';
import { Brain, Twitter, Linkedin, Instagram, Mail } from 'lucide-react';
import NewsletterForm from './NewsletterForm';

const footerLinks: Record<string, { name: string; href: string }[]> = {
  Company: [
    { name: 'About Us',  href: '/about'   },
    { name: 'Careers',   href: '/careers' },
    { name: 'Blog',      href: '/blog'    },
    { name: 'Contact',   href: '/contact' },
  ],
  Product: [
    { name: 'For Students',     href: '/students'     },
    { name: 'For Universities', href: '/universities' },
    { name: 'Counsellors',      href: '/counsellors'  },
    { name: 'Pricing',          href: '/pricing'      },
  ],
  Legal: [
    { name: 'Privacy Policy',   href: '/privacy' },
    { name: 'Terms of Service', href: '/terms'   },
    { name: 'Cookie Policy',    href: '/cookies' },
  ],
};

const socialLinks = [
  { label: 'Twitter',   Icon: Twitter,   href: '#' },
  { label: 'LinkedIn',  Icon: Linkedin,  href: '#' },
  { label: 'Instagram', Icon: Instagram, href: '#' },
];

export default function Footer() {
  return (
    <footer className="border-t border-white/8 pt-20 pb-8 relative overflow-hidden">
      {/* Subtle background orb */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[600px] h-40 bg-primary-600/8 rounded-full blur-3xl pointer-events-none" />

      <div className="section-container relative z-10">
        {/* Newsletter banner */}
        <div className="card-glass rounded-3xl p-8 md:p-10 mb-16 flex flex-col md:flex-row items-center justify-between gap-6 border border-primary-500/15">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 rounded-2xl bg-primary-500/20 flex items-center justify-center flex-shrink-0">
              <Mail className="w-6 h-6 text-primary-400" />
            </div>
            <div>
              <p className="text-white font-bold text-lg">Stay in the loop</p>
              <p className="text-white/50 text-sm">Wellness tips, campus news &amp; platform updates — weekly.</p>
            </div>
          </div>
          <NewsletterForm />
        </div>

        {/* Main footer grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-10 mb-14">
          {/* Brand column */}
          <div className="lg:col-span-2">
            <Link href="/" className="flex items-center space-x-2 mb-5">
              <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-secondary-600 rounded-xl flex items-center justify-center shadow-glow">
                <Brain className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-white tracking-tight">
                Fe<span className="text-primary-400">Mental</span>
              </span>
            </Link>
            <p className="text-white/50 mb-6 max-w-xs leading-relaxed text-sm">
              A hybrid digital-physical wellness ecosystem for university students in
              Sub-Saharan Africa — built to make mental health support the norm, not
              the exception.
            </p>
            <div className="flex space-x-3">
              {socialLinks.map(({ label, Icon, href }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  className="w-10 h-10 bg-white/5 hover:bg-primary-500/20 rounded-xl flex items-center justify-center transition-all duration-300 border border-white/8 hover:border-primary-500/30"
                >
                  <Icon className="w-4 h-4 text-white/60 hover:text-white" />
                </a>
              ))}
            </div>
          </div>

          {/* Link columns */}
          {Object.entries(footerLinks).map(([heading, links]) => (
            <div key={heading}>
              <h3 className="text-white font-semibold mb-5 text-sm uppercase tracking-wider">{heading}</h3>
              <ul className="space-y-3">
                {links.map(({ name, href }) => (
                  <li key={name}>
                    <Link
                      href={href}
                      className="text-white/50 hover:text-white text-sm transition-colors hover:translate-x-1 inline-flex items-center group"
                    >
                      <span className="w-0 overflow-hidden group-hover:w-3 transition-all duration-200 text-primary-400">›</span>
                      {name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="pt-8 border-t border-white/8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-white/40 text-sm">© 2025 FeMental. All rights reserved. Built with ♥ for African students.</p>
          <div className="flex items-center space-x-2 text-sm">
            <div className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent-green opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-accent-green" />
            </div>
            <span className="text-white/40 text-xs">All systems operational</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
