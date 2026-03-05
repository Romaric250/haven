import Image from 'next/image';
import { Linkedin, Twitter, Globe } from 'lucide-react';

interface SocialLink {
  label: string;
  Icon: React.ElementType;
  href: string;
}

interface TeamMember {
  name: string;
  role: string;
  bio: string;
  image: string;
  gradient: string;
  socials: SocialLink[];
}

const team: TeamMember[] = [
  {
    name: 'Amara Osei',
    role: 'Co-founder & CEO',
    bio: 'Former student counsellor passionate about making mental health support accessible across African campuses.',
    image: 'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=400&h=400&fit=crop&crop=face',
    gradient: 'from-primary-500 to-secondary-500',
    socials: [
      { label: 'LinkedIn', Icon: Linkedin, href: '#' },
      { label: 'Twitter',  Icon: Twitter,  href: '#' },
    ],
  },
  {
    name: 'Kagiso Mokoena',
    role: 'Co-founder & CTO',
    bio: 'Full-stack engineer who believes technology can bridge the mental health gap for students across the continent.',
    image: 'https://images.unsplash.com/photo-1506277886164-e25aa3f4ef7f?w=400&h=400&fit=crop&crop=face',
    gradient: 'from-blue-500 to-primary-500',
    socials: [
      { label: 'LinkedIn', Icon: Linkedin, href: '#' },
      { label: 'Website',  Icon: Globe,    href: '#' },
    ],
  },
  {
    name: 'Zola Dlamini',
    role: 'Head of Clinical Services',
    bio: 'Licensed psychologist with 10+ years of experience working with young adults in South Africa and beyond.',
    image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&h=400&fit=crop&crop=face',
    gradient: 'from-secondary-500 to-pink-500',
    socials: [
      { label: 'LinkedIn', Icon: Linkedin, href: '#' },
      { label: 'Twitter',  Icon: Twitter,  href: '#' },
    ],
  },
  {
    name: 'Tendai Mutasa',
    role: 'Head of Partnerships',
    bio: "Builds relationships with universities and health organizations to expand FeMental's reach across Sub-Saharan Africa.",
    image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop&crop=face',
    gradient: 'from-accent-green to-blue-500',
    socials: [
      { label: 'LinkedIn', Icon: Linkedin, href: '#' },
      { label: 'Twitter',  Icon: Twitter,  href: '#' },
    ],
  },
  {
    name: 'Nadia Boateng',
    role: 'Lead UX Designer',
    bio: 'Crafts intuitive, empathetic experiences that help students feel safe, heard, and supported from the very first tap.',
    image: 'https://images.unsplash.com/photo-1589156280159-27698a70f29e?w=400&h=400&fit=crop&crop=face',
    gradient: 'from-pink-500 to-secondary-500',
    socials: [
      { label: 'LinkedIn', Icon: Linkedin, href: '#' },
      { label: 'Website',  Icon: Globe,    href: '#' },
    ],
  },
  {
    name: 'Emeka Nwosu',
    role: 'Community & Growth Lead',
    bio: 'Former student union president who channels his network to build vibrant peer-support communities on every campus.',
    image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=400&fit=crop&crop=face',
    gradient: 'from-blue-500 to-accent-green',
    socials: [
      { label: 'LinkedIn', Icon: Linkedin, href: '#' },
      { label: 'Twitter',  Icon: Twitter,  href: '#' },
    ],
  },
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
          {team.map(({ name, role, bio, image, gradient, socials }) => (
            <div
              key={name}
              className="card-glass-hover group flex flex-col items-center text-center rounded-3xl"
            >
              {/* Avatar */}
              <div className={`relative w-24 h-24 rounded-2xl mb-4 overflow-hidden ring-2 ring-white/10 group-hover:ring-primary-500/50 transition-all duration-300`}>
                <Image
                  src={image}
                  alt={name}
                  fill
                  className="object-cover"
                />
                {/* Gradient overlay on hover */}
                <div className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-0 group-hover:opacity-20 transition-opacity duration-300`} />
              </div>

              {/* Info */}
              <h3 className="text-lg font-bold text-white mb-1">{name}</h3>
              <p className="text-primary-400 text-sm font-medium mb-3">{role}</p>
              <p className="text-white/60 text-sm leading-relaxed mb-5">{bio}</p>

              {/* Socials */}
              <div className="flex items-center space-x-3 mt-auto">
                {socials.map(({ label, Icon, href }) => (
                  <a
                    key={label}
                    href={href}
                    aria-label={label}
                    className="w-8 h-8 rounded-lg bg-white/5 hover:bg-primary-500/30 border border-white/10 hover:border-primary-500/50 flex items-center justify-center transition-all duration-300"
                  >
                    <Icon className="w-4 h-4 text-white/70 hover:text-white" />
                  </a>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
