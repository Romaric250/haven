import Image from 'next/image';
import Link from 'next/link';

interface AuthLayoutProps {
  children: React.ReactNode;
  quote?: string;
  subquote?: string;
  wide?: boolean;
}

export default function AuthLayout({
  children,
  quote = 'Supporting your mind, empowering your future.',
  subquote = 'Exclusive for university students across Africa.',
  wide = false,
}: AuthLayoutProps) {
  return (
    <div className="min-h-screen bg-[#f5f4f8] flex items-center justify-center p-4 py-10">
      <div className={`w-full ${wide ? 'max-w-5xl' : 'max-w-4xl'} bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col md:flex-row`}>

        {/* ── Left: Image panel ── */}
        <div className={`relative ${wide ? 'md:w-[38%]' : 'md:w-[45%]'} min-h-[260px] md:min-h-full flex-shrink-0 overflow-hidden`}>
          <Image
            src="https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=800&h=1000&fit=crop&crop=center"
            alt="University campus"
            fill
            className="object-cover"
            priority
          />
          {/* Dark overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/20" />

          {/* Brand mark */}
          <Link
            href="/"
            className="absolute top-6 left-6 z-10"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="https://g9kbtbs1bu.ufs.sh/f/woziFUfAWTFpDkWdGE9KexL2Qoyjz18lsWIHafiJEhqRT6U3"
              alt="FeMental"
              className="h-10 w-auto object-contain drop-shadow-lg"
            />
          </Link>

          {/* Bottom quote */}
          <div className="absolute bottom-8 left-6 right-6 z-10">
            <p className="text-white font-bold text-2xl leading-snug mb-2">{quote}</p>
            <p className="text-white/70 text-sm">{subquote}</p>
          </div>
        </div>

        {/* ── Right: Form panel ── */}
        <div className="flex-1 flex flex-col justify-center px-8 py-8 md:px-10 bg-white">
          {children}
        </div>

      </div>
    </div>
  );
}
