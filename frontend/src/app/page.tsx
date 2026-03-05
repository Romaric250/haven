import Navbar from '@/components/Navbar';
import Hero from '@/components/Hero';
import TrustedBy from '@/components/TrustedBy';
import HowItWorks from '@/components/HowItWorks';
import Stats from '@/components/Stats';
import ProfessionalSupport from '@/components/ProfessionalSupport';
import Team from '@/components/Team';
import CTA from '@/components/CTA';
import Footer from '@/components/Footer';

export default function Home() {
  return (
    <div className="min-h-screen">
      <Navbar />
      <main>
        <div id="home">
          <Hero />
        </div>
        <TrustedBy />
        <div id="features">
          <HowItWorks />
        </div>
        <Stats />
        <div id="about">
          <ProfessionalSupport />
        </div>
        <Team />
        <div id="partners">
          <CTA />
        </div>
      </main>
      <Footer />
    </div>
  );
}
