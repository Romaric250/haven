import { GraduationCap, Landmark, Star, School, BookOpen, FlaskConical, University } from 'lucide-react';

const universities = [
  { name: 'UCT',            Icon: GraduationCap  },
  { name: 'Wits',           Icon: Landmark       },
  { name: 'Stellenbosch',   Icon: Star           },
  { name: 'University of Pretoria', Icon: School },
  { name: 'UJ',             Icon: BookOpen       },
  { name: 'UKZN',           Icon: FlaskConical   },
  { name: 'Rhodes',         Icon: University     },
  // duplicate set for seamless loop
  { name: 'UCT',            Icon: GraduationCap  },
  { name: 'Wits',           Icon: Landmark       },
  { name: 'Stellenbosch',   Icon: Star           },
  { name: 'University of Pretoria', Icon: School },
  { name: 'UJ',             Icon: BookOpen       },
  { name: 'UKZN',           Icon: FlaskConical   },
  { name: 'Rhodes',         Icon: University     },
];

export default function TrustedBy() {
  return (
    <section className="py-20 overflow-hidden relative">
      {/* Fade masks */}
      <div className="absolute left-0 inset-y-0 w-32 bg-gradient-to-r from-dark-200 to-transparent z-10 pointer-events-none" />
      <div className="absolute right-0 inset-y-0 w-32 bg-gradient-to-l from-dark-200 to-transparent z-10 pointer-events-none" />

      <div className="section-container mb-10">
        <p className="text-center text-white/50 text-xs uppercase tracking-[0.2em] font-medium">
          Trusted by leading universities across Africa
        </p>
      </div>

      {/* Marquee */}
      <div className="flex overflow-hidden">
        <div className="marquee-track gap-4">
          {universities.map(({ name, Icon }, i) => (
            <div
              key={`${name}-${i}`}
              className="flex-shrink-0 flex items-center space-x-3 px-6 py-3 bg-white/[0.04] rounded-xl border border-white/8 hover:bg-white/[0.08] hover:border-primary-500/30 transition-all duration-300 cursor-default mx-2"
            >
              <Icon className="w-4 h-4 text-primary-400 flex-shrink-0" />
              <span className="text-white/80 font-semibold text-sm whitespace-nowrap">{name}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
