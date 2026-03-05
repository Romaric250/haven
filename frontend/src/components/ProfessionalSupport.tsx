import Image from 'next/image';
import Link from 'next/link';
import { ShieldCheck, CalendarClock, Lock, Star } from 'lucide-react';

const features = [
  { Icon: ShieldCheck,   label: 'Verified & licensed professionals',      color: 'bg-violet-500/15 text-violet-400' },
  { Icon: CalendarClock, label: 'Flexible scheduling around your classes', color: 'bg-blue-500/15 text-blue-400'    },
  { Icon: Lock,          label: '100% confidential & POPIA-compliant',    color: 'bg-green-500/15 text-accent-green'},
];

const reviews = [
  { name: 'Aisha M.',  avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=80&h=80&fit=crop&crop=face', text: '"My counsellor genuinely understands what it\'s like to be a first-year far from home."' },
  { name: 'Sipho N.',  avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80&h=80&fit=crop&crop=face', text: '"Booked my first session in under 2 minutes. Game changer."' },
];

export default function ProfessionalSupport() {
  return (
    <section className="py-28 relative overflow-hidden">
      {/* Decorative orbs */}
      <div className="absolute -left-40 top-1/2 -translate-y-1/2 w-80 h-80 bg-primary-600/15 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute -right-40 top-1/2 -translate-y-1/2 w-80 h-80 bg-secondary-600/15 rounded-full blur-[100px] pointer-events-none" />

      <div className="section-container relative z-10">
        <div className="grid lg:grid-cols-2 gap-16 items-center">

          {/* ── Left: Image ── */}
          <div className="relative order-2 lg:order-1">
            {/* Outer glow */}
            <div className="absolute inset-0 bg-gradient-to-br from-primary-500/20 to-secondary-500/20 rounded-3xl blur-2xl scale-95" />

            <div className="relative card-glass rounded-3xl p-3 overflow-hidden">
              <div className="relative aspect-[4/5] rounded-2xl overflow-hidden">
                <Image
                  src="https://images.unsplash.com/photo-1551836022-d5d88e9218df?w=700&h=875&fit=crop&crop=top"
                  alt="Professional counsellor in a session"
                  fill
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-dark-200/60 via-transparent to-transparent" />

                {/* Floating review cards */}
                {reviews.map((r, i) => (
                  <div
                    key={r.name}
                    className={`absolute ${i === 0 ? 'bottom-20 -left-6' : 'top-10 -right-6'} bg-dark-100/90 backdrop-blur-lg border border-white/10 rounded-2xl p-4 max-w-[220px] shadow-2xl`}
                  >
                    <div className="flex items-center space-x-2 mb-2">
                      <div className="relative w-8 h-8 rounded-full overflow-hidden ring-1 ring-primary-400/40 flex-shrink-0">
                        <Image src={r.avatar} alt={r.name} fill className="object-cover" />
                      </div>
                      <div>
                        <p className="text-white text-xs font-semibold">{r.name}</p>
                        <div className="flex">
                          {[...Array(5)].map((_, j) => (
                            <Star key={j} className="w-2.5 h-2.5 fill-yellow-400 text-yellow-400" />
                          ))}
                        </div>
                      </div>
                    </div>
                    <p className="text-white/70 text-[11px] leading-relaxed italic">{r.text}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ── Right: Content ── */}
          <div className="order-1 lg:order-2 space-y-7">
            <span className="section-label">Professional Support</span>
            <h2 className="text-4xl md:text-5xl font-bold leading-tight">
              Real Help,{' '}
              <span className="gradient-text">Just a Tap Away</span>
            </h2>
            <p className="text-white/65 text-lg leading-relaxed">
              Sometimes you need more than peer support. FeMental connects you with
              certified counsellors who understand the unique pressures of university
              life across Sub-Saharan Africa.
            </p>

            {/* Feature list */}
            <div className="space-y-4">
              {features.map(({ Icon, label, color }) => (
                <div key={label} className="flex items-center space-x-4 p-4 rounded-2xl bg-white/[0.03] border border-white/8 hover:border-white/15 transition-colors">
                  <div className={`w-10 h-10 rounded-xl ${color} flex items-center justify-center flex-shrink-0`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <p className="text-white/80 font-medium">{label}</p>
                </div>
              ))}
            </div>

            <div className="pt-2">
              <Link href="/counsellors" className="btn-primary inline-flex items-center space-x-2">
                <span>Find a Counsellor</span>
                <span>→</span>
              </Link>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
