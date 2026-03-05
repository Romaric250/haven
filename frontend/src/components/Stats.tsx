const stats = [
  {
    value: '52+',
    label: 'Partner Universities',
    description: 'Across 8 Sub-Saharan African countries',
    gradient: 'from-violet-500 to-purple-600',
  },
  {
    value: '12,000+',
    label: 'Active Students',
    description: 'Engaging with wellness tools monthly',
    gradient: 'from-blue-500 to-cyan-500',
  },
  {
    value: '94%',
    label: 'Reported Improvement',
    description: 'In mood and stress management within 4 weeks',
    gradient: 'from-pink-500 to-rose-500',
  },
  {
    value: '300+',
    label: 'Licensed Counsellors',
    description: 'Available for same-week bookings',
    gradient: 'from-amber-500 to-orange-500',
  },
];

export default function Stats() {
  return (
    <section className="py-24 relative overflow-hidden">
      {/* BG gradient band */}
      <div className="absolute inset-0 bg-gradient-to-r from-primary-900/20 via-dark-200 to-secondary-900/20 pointer-events-none" />

      <div className="section-container relative z-10">
        {/* Header */}
        <div className="text-center mb-16">
          <span className="section-label">Impact by Numbers</span>
          <h2 className="text-4xl md:text-5xl font-bold">
            The Results Speak{' '}
            <span className="gradient-text">for Themselves</span>
          </h2>
        </div>

        {/* Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map(({ value, label, description, gradient }) => (
            <div key={label} className="group relative card-glass rounded-3xl p-8 text-center overflow-hidden hover:-translate-y-1 transition-transform duration-300">
              {/* Glowing top bar */}
              <div className={`absolute top-0 left-1/2 -translate-x-1/2 w-16 h-1 rounded-full bg-gradient-to-r ${gradient} group-hover:w-3/4 transition-all duration-500`} />

              {/* Bottom corner accent */}
              <div className={`absolute bottom-0 right-0 w-24 h-24 bg-gradient-to-tl ${gradient} opacity-[0.07] rounded-tl-full pointer-events-none`} />

              <p className={`text-5xl font-bold tracking-tight bg-gradient-to-r ${gradient} bg-clip-text text-transparent mb-3`}>
                {value}
              </p>
              <p className="text-white font-semibold mb-2">{label}</p>
              <p className="text-white/50 text-sm leading-relaxed">{description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
