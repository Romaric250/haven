'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { Brain, Menu, X } from 'lucide-react';

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen]     = useState(false);
  const [scrolled, setScrolled]         = useState(false);
  const [readProgress, setReadProgress] = useState(0);
  const [activeSection, setActiveSection] = useState('home');

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 20);
      const docH = document.documentElement.scrollHeight - window.innerHeight;
      setReadProgress(docH > 0 ? (window.scrollY / docH) * 100 : 0);

      // Highlight active section
      const sections = ['home', 'features', 'about', 'partners'];
      for (const id of [...sections].reverse()) {
        const el = document.getElementById(id);
        if (el && window.scrollY >= el.offsetTop - 120) {
          setActiveSection(id);
          break;
        }
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollTo = (id: string) => {
    setIsMenuOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const navLinks = [
    { label: 'Home',     id: 'home'     },
    { label: 'Features', id: 'features' },
    { label: 'About Us', id: 'about'    },
    { label: 'Partners', id: 'partners' },
  ];

  return (
    <>
      {/* Read-progress bar */}
      <div className="fixed top-0 left-0 right-0 h-[2px] z-[60] bg-transparent">
        <div
          className="h-full bg-gradient-to-r from-primary-400 to-secondary-400 transition-all duration-100"
          style={{ width: `${readProgress}%` }}
        />
      </div>

      <nav
        className={`fixed top-[2px] left-0 right-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'bg-dark-200/90 backdrop-blur-xl border-b border-white/10 shadow-[0_4px_30px_rgba(0,0,0,0.4)]'
            : 'bg-transparent border-b border-transparent'
        }`}
      >
        <div className="section-container">
          <div className="flex items-center justify-between h-20">
            {/* Logo */}
            <button onClick={() => scrollTo('home')} className="flex items-center space-x-2 group">
              <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-secondary-600 rounded-xl flex items-center justify-center shadow-glow group-hover:scale-110 transition-transform duration-300">
                <Brain className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-white tracking-tight">
                Fe<span className="text-primary-400">Mental</span>
              </span>
            </button>

            {/* Desktop links */}
            <div className="hidden md:flex items-center space-x-1">
              {navLinks.map(({ label, id }) => {
                const isActive = activeSection === id;
                return (
                  <button
                    key={id}
                    onClick={() => scrollTo(id)}
                    className={`relative px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                      isActive
                        ? 'text-white bg-primary-500/20 border border-primary-500/30'
                        : 'text-white/70 hover:text-white hover:bg-white/[0.08]'
                    }`}
                  >
                    {label}
                    {isActive && (
                      <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-primary-400" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Desktop CTA */}
            <div className="hidden md:flex items-center space-x-3">
              <Link href="/login" className="text-sm text-white/70 hover:text-white transition-colors px-3 py-2">
                Log In
              </Link>
              <Link href="/join" className="btn-primary text-sm py-2.5">
                Get Started
              </Link>
            </div>

            {/* Mobile toggle */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden text-white p-2 rounded-lg hover:bg-white/10 transition-colors"
              aria-label="Toggle menu"
            >
              {isMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>

          {/* Mobile menu */}
          {isMenuOpen && (
            <div className="md:hidden pb-6 pt-2 space-y-1 border-t border-white/10 mt-2 bg-dark-200/95 backdrop-blur-xl rounded-b-2xl px-2">
              {navLinks.map(({ label, id }) => (
                <button
                  key={id}
                  onClick={() => scrollTo(id)}
                  className="w-full text-left block px-4 py-3 rounded-xl text-white/80 hover:text-white hover:bg-white/[0.08] transition-all"
                >
                  {label}
                </button>
              ))}
              <div className="pt-3 flex flex-col gap-2 px-1">
                <Link href="/login" className="block text-center py-3 text-white/70 hover:text-white transition-colors">Log In</Link>
                <Link href="/join" className="btn-primary text-center">Get Started</Link>
              </div>
            </div>
          )}
        </div>
      </nav>
    </>
  );
}
