interface TeamMember {
  name: string;
  role: string;
}

const getInitials = (name: string) => {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
};

const team: TeamMember[] = [
  { name: 'Nana Ayepa Cobbina', role: 'CEO' },
  { name: 'Omodele', role: 'COO' },
  { name: 'Danielle Daniel-Aduodeh', role: 'CTO' },
  { name: 'Paulina Amankwah', role: 'CMO' },
  { name: 'Deladem', role: 'CFO' },
  { name: 'Nana Kwabena', role: 'Head of Sales' },
  { name: 'Kyra', role: 'Marketing Team Member' },
  { name: 'Selma', role: 'Marketing Team Member' },
  { name: 'Ben', role: 'Finance Team Member' },
  { name: 'Barima', role: 'Product Developer' },
  { name: 'Diana', role: 'Product Developer' },
];

export default function Team() {
  return (
    <section className="py-24">
      <div className="section-container">
        {/* Header */}
        <div className="text-center mb-16">
          <span className="section-label">Our Team</span>
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            Built by Students,{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-400 to-secondary-400">
              Driven by Purpose
            </span>
          </h2>
          <p className="text-white/70 text-lg max-w-2xl mx-auto">
            We are a passionate team of mental health advocates, technologists, and
            community builders on a mission to transform student wellness in Africa.
          </p>
        </div>

        {/* Cards */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {team.map(({ name, role }) => (
            <div
              key={name}
              className="card-glass flex flex-col items-center text-center rounded-3xl"
            >
              {/* Avatar */}
              <div className="w-24 h-24 rounded-full mb-4 flex items-center justify-center text-2xl font-medium bg-white/10 text-white/90">
                {getInitials(name)}
              </div>

              {/* Info */}
              <h3 className="text-lg font-bold text-white mb-1">{name}</h3>
              <p className="text-primary-400 text-sm font-medium">{role}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
