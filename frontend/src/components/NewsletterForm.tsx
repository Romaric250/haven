'use client';

import { ArrowRight } from 'lucide-react';

export default function NewsletterForm() {
  return (
    <form
      className="flex w-full md:w-auto gap-2"
      onSubmit={(e) => e.preventDefault()}
    >
      <input
        type="email"
        placeholder="your@university.ac.za"
        className="flex-1 md:w-64 bg-white/5 border border-white/10 rounded-full px-5 py-3 text-sm text-white placeholder-white/30 focus:outline-none focus:border-primary-500/50 focus:ring-1 focus:ring-primary-500/30 transition-all"
      />
      <button
        type="submit"
        className="btn-primary flex items-center space-x-1.5 py-3 px-5 text-sm flex-shrink-0"
      >
        <span>Subscribe</span>
        <ArrowRight className="w-3.5 h-3.5" />
      </button>
    </form>
  );
}
