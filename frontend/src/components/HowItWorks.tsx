import { CheckCircle2, Gamepad2, MessageCircle } from 'lucide-react';
import { ElementType } from 'react';

interface Step {
  number: string;
  title: string;
  description: string;
  Icon: ElementType;
  color: string;
  iconBg: string;
  accent: string;
}

const steps: Step[] = [
  {
    number: '01',
    title: 'Daily Check-in',
    description:
      'Track your mood every day to discover emotional patterns and triggers. Get personalised insights and a visual wellness timeline.',
    Icon: CheckCircle2,
    color: 'from-violet-500 to-purple-600',
    iconBg: 'bg-violet-500/15',
    accent: 'text-violet-400',
  },
  {
    number: '02',
    title: 'Explore & Play',
    description:
      'Engage with therapeutic mini-games, guided journals, and breathing exercises designed to reduce stress around exam season.',
    Icon: Gamepad2,
    color: 'from-blue-500 to-cyan-500',
    iconBg: 'bg-blue-500/15',
    accent: 'text-blue-400',
  },
  {
    number: '03',
    title: 'Connect & Heal',
    description:
      'Chat with verified Haven Pals for peer support or book a session with a licensed counsellor — on your schedule.',
    Icon: MessageCircle,
    color: 'from-pink-500 to-rose-500',
    iconBg: 'bg-pink-500/15',
    accent: 'text-pink-400',
  },
];

export default function HowItWorks() {
  return (
    <section className="py-28 relative overflow-hidden">
      {/* BG orb */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary-600/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="section-container relative z-10">
        {/* Header */}
        <div className="text-center mb-20">
          <span className="section-label">How It Works</span>
          <h2 className="text-4xl md:text-5xl font-bold mb-5 leading-tight">
            Your Journey to Wellness in{' '}
            <span className="gradient-text">3 Simple Steps</span>
          </h2>
          <p className="text-white/60 text-lg max-w-2xl mx-auto">
            A science-backed, student-centred process that fits around your schedule —
            not the other way around.
          </p>
        </div>

        {/* Steps */}
        <div className="relative grid md:grid-cols-3 gap-8">
          {/* Connector line (desktop only) */}
          <div className="hidden md:block absolute top-14 left-[calc(16.66%+1rem)] right-[calc(16.66%+1rem)] h-px bg-gradient-to-r from-violet-500/40 via-blue-500/40 to-pink-500/40 pointer-events-none" />

          {steps.map(({ number, title, description, Icon, color, iconBg, accent }) => (
            <div key={number} className="relative group">
              {/* Card */}
              <div className="card-glass-hover h-full flex flex-col rounded-3xl p-8 pt-10">
                {/* Number badge */}
                <div className={`absolute -top-5 left-8 w-10 h-10 rounded-2xl bg-gradient-to-br ${color} flex items-center justify-center font-bold text-sm text-white shadow-lg border-2 border-dark-200`}>
                  {number}
                </div>

                {/* Icon */}
                <div className={`w-14 h-14 ${iconBg} rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}>
                  <Icon className={`w-7 h-7 ${accent}`} />
                </div>

                <h3 className="text-xl font-bold mb-3 text-white">{title}</h3>
                <p className="text-white/60 leading-relaxed text-sm flex-1">{description}</p>

                {/* Bottom gradient accent */}
                <div className={`mt-6 h-0.5 w-12 rounded-full bg-gradient-to-r ${color} group-hover:w-full transition-all duration-500`} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
