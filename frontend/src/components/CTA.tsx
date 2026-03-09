import Link from 'next/link';
import { ArrowRight, Smartphone, Sparkles } from 'lucide-react';

export default function CTA() {
  return (
    <section className="py-24 relative overflow-hidden">
      <div className="section-container">
        <div className="relative rounded-[2rem] overflow-hidden">
          {/* Animated gradient background */}
          <div className="absolute inset-0 bg-gradient-to-br from-primary-600 via-secondary-600 to-primary-800" />

          {/* Mesh overlay */}
          <div
            className="absolute inset-0 opacity-10 pointer-events-none"
            style={{
              backgroundImage:
                'radial-gradient(circle at 2px 2px, white 1px, transparent 0)',
              backgroundSize: '32px 32px',
            }}
          />

          {/* Decorative orbs */}
          <div className="absolute -top-20 -right-20 w-64 h-64 bg-white/10 rounded-full blur-2xl pointer-events-none" />
          <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-white/10 rounded-full blur-2xl pointer-events-none" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-primary-400/10 rounded-full blur-3xl pointer-events-none" />

          {/* Content */}
          <div className="relative z-10 px-8 md:px-16 py-16 md:py-20 text-center max-w-4xl mx-auto space-y-8">
            {/* Badge */}
            <div className="inline-flex items-center space-x-2 bg-white/15 backdrop-blur-sm border border-white/25 rounded-full px-4 py-2 text-sm text-white">
              <Sparkles className="w-4 h-4 text-yellow-300" />
              <span>Free for students — always</span>
            </div>

            <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight text-white">
              Your campus life is hard.
              <br />
              <span className="text-white/80">Your mental health support</span>
              <br />
              shouldn&apos;t be.
            </h2>

            <p className="text-lg text-white/80 max-w-xl mx-auto leading-relaxed">
              Join thousands of students across Africa who are taking control of their
              wellbeing — one day at a time.
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-2">
              <Link
                href="/join"
                className="group inline-flex items-center justify-center space-x-2 bg-white text-primary-700 hover:bg-white/95 font-bold px-8 py-4 rounded-full transition-transform duration-200 hover:scale-[1.02] shadow-xl"
              >
                <span>Get Started Free</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform duration-200" />
              </Link>
              <Link
                href="/download"
                className="inline-flex items-center justify-center space-x-2 bg-white/10 hover:bg-white/20 backdrop-blur-sm border-2 border-white/30 text-white font-semibold px-8 py-4 rounded-full transition-transform duration-200 hover:scale-[1.02]"
              >
                <Smartphone className="w-4 h-4" />
                <span>Download the App</span>
              </Link>
            </div>

            {/* Trust line */}
            <p className="text-white/50 text-sm">
              No credit card required &nbsp;·&nbsp; POPIA compliant &nbsp;·&nbsp; Cancel anytime
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
