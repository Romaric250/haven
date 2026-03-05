'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { Brain, ArrowRight, ArrowLeft, MessageCircle, Smile, Heart, Shield, Send, BookOpen, Gamepad2, Hand, Users2, CloudRain } from 'lucide-react';
import { getStoredUser } from '@/lib/auth';
import { userApi } from '@/lib/api';
import { setAuth } from '@/lib/auth';

const TOTAL_STEPS = 4;

const themes = [
  { id: 'classic' as const, name: 'Classic FeMental', desc: 'Vibrant Pink, Purple & Blue', gradient: 'from-primary-400 via-secondary-500 to-primary-600' },
  { id: 'ocean' as const, name: 'Ocean Calm', desc: 'Deep Blues & Teals', gradient: 'from-cyan-400 via-blue-500 to-teal-600' },
  { id: 'sunset' as const, name: 'Sunset Glow', desc: 'Warm Oranges & Pinks', gradient: 'from-orange-400 via-rose-500 to-pink-600' },
];

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [selectedTheme, setSelectedTheme] = useState<'classic' | 'ocean' | 'sunset'>('classic');
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState<{ firstName?: string } | null>(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const u = getStoredUser() as { firstName?: string } | null;
    if (!u) {
      router.replace('/login');
      return;
    }
    setUser(u);
    setChecking(false);
  }, [router]);

  const handleNext = async () => {
    if (step < TOTAL_STEPS) {
      setStep(step + 1);
    } else {
      setLoading(true);
      try {
        const res = await userApi.completeOnboarding({ themePreference: selectedTheme });
        if (res.success && res.data) {
          const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
          const refresh = typeof window !== 'undefined' ? localStorage.getItem('refreshToken') : null;
          if (token && refresh) setAuth(token, refresh, { ...getStoredUser(), ...res.data });
          router.push('/dashboard');
          router.refresh();
        }
      } catch {
        setLoading(false);
      }
    }
  };

  const handleSkip = () => {
    if (step < TOTAL_STEPS) {
      setStep(TOTAL_STEPS);
    } else {
      handleNext();
    }
  };

  if (checking || !user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <span className="w-8 h-8 border-2 border-primary-500/30 border-t-primary-500 rounded-full animate-spin" />
      </div>
    );
  }

  const firstName = user.firstName || 'there';

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <header className="flex items-center justify-between px-8 py-6">
        <Link href="/" className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-secondary-600 rounded-xl flex items-center justify-center">
            <Brain className="w-6 h-6 text-white" />
          </div>
          <span className="font-bold text-gray-900 text-xl">Fe<span className="text-primary-600">Mental</span></span>
        </Link>
        <button onClick={handleSkip} className="text-primary-600 hover:text-primary-500 text-sm font-semibold flex items-center gap-2">
          Skip intro <ArrowRight className="w-4 h-4" />
        </button>
      </header>

      {/* Progress dots */}
      <div className="flex justify-center gap-3 mb-8">
        {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
          <div
            key={i}
            className={`h-2 rounded-full transition-all ${
              i + 1 <= step ? 'bg-primary-600 w-10' : 'bg-gray-200 w-2'
            }`}
          />
        ))}
      </div>

      {/* Content */}
      <main className="flex-1 flex items-center justify-center px-8 pb-16">
        <div className="w-full max-w-5xl">
          {step === 1 && (
            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden flex flex-col md:flex-row min-h-[480px]">
              <div className="md:w-[45%] relative h-72 md:h-auto min-h-[320px]">
                <Image
                  src="https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=800&h=600&fit=crop"
                  alt="Campus community"
                  fill
                  className="object-cover"
                />
              </div>
              <div className="flex-1 p-10 md:p-14 flex flex-col justify-center">
                <div className="w-14 h-14 rounded-full bg-primary-100 flex items-center justify-center mb-6">
                  <Hand className="w-7 h-7 text-primary-600" />
                </div>
                <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-3 leading-tight">
                  Welcome to <span className="text-primary-600">FeMental</span>, {firstName}!
                </h1>
                <p className="text-gray-600 text-lg mb-8 leading-relaxed">
                  Your safe, private space to connect, share, and find support during your university journey. We&apos;re so glad you&apos;re here with us.
                </p>
                <button
                  onClick={handleNext}
                  className="w-full md:w-auto flex items-center justify-center gap-2 bg-primary-600 hover:bg-primary-500 text-white font-semibold py-3.5 px-8 rounded-xl transition-all text-base"
                >
                  Get Started <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden flex flex-col md:flex-row min-h-[480px]">
              <div className="md:w-[40%] p-12 md:p-14 flex items-center justify-center bg-primary-50/40">
                <div className="grid grid-cols-2 gap-6 w-56">
                  <MessageCircle className="w-12 h-12 text-primary-400" />
                  <Smile className="w-12 h-12 text-primary-400" />
                  <Heart className="w-12 h-12 text-primary-500" />
                  <Smile className="w-12 h-12 text-primary-400" />
                  <MessageCircle className="w-12 h-12 text-primary-400" />
                </div>
              </div>
              <div className="flex-1 p-10 md:p-14 flex flex-col justify-center">
                <p className="text-primary-600 text-xs font-semibold uppercase tracking-widest mb-3 flex items-center gap-2">
                  <Users2 className="w-4 h-4" /> Community Support
                </p>
                <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4 leading-tight">
                  Find Your <span className="text-primary-600">Haven Pal</span>
                </h1>
                <p className="text-gray-600 text-lg mb-8 leading-relaxed">
                  Connect anonymously with a peer supporter. Share your thoughts and feelings in a safe, judgment-free space designed for mutual support and understanding.
                </p>
                <div className="grid grid-cols-2 gap-5 mb-8">
                  <div className="p-5 rounded-xl border border-gray-100 bg-primary-50/30">
                    <Send className="w-9 h-9 text-primary-500 mb-3" />
                    <p className="font-semibold text-gray-900 text-base">100% Anonymous</p>
                    <p className="text-sm text-gray-600 mt-1">Your identity is protected always.</p>
                  </div>
                  <div className="p-5 rounded-xl border border-gray-100 bg-primary-50/30">
                    <Shield className="w-9 h-9 text-primary-500 mb-3" />
                    <p className="font-semibold text-gray-900 text-base">Verified Peers</p>
                    <p className="text-sm text-gray-600 mt-1">University verified students.</p>
                  </div>
                </div>
                <button
                  onClick={handleNext}
                  className="w-full flex items-center justify-center gap-2 bg-primary-600 hover:bg-primary-500 text-white font-semibold py-3.5 rounded-xl text-base"
                >
                  Next Step <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden flex flex-col md:flex-row min-h-[480px]">
              <div className="md:w-1/2 p-10 md:p-14 order-2 md:order-1 flex flex-col justify-center">
                <p className="text-primary-600 text-xs font-semibold uppercase tracking-widest mb-3 flex items-center gap-2">
                  <CloudRain className="w-4 h-4" /> Mood Forecast
                </p>
                <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4 leading-tight">
                  Track Your <span className="text-primary-600">Emotional Forecast</span>
                </h1>
                <p className="text-gray-600 text-lg mb-8 leading-relaxed">
                  Just like the weather, feelings change. Daily mood check-ins help us understand your patterns and recommend personalized activities like calming games or reflective journaling to brighten your day.
                </p>
                <div className="flex flex-col sm:flex-row gap-5 mb-8">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-primary-100 flex items-center justify-center flex-shrink-0">
                      <BookOpen className="w-6 h-6 text-primary-600" />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900 text-base">Daily Journaling</p>
                      <p className="text-sm text-gray-600 mt-1">Record your thoughts safely</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-primary-100 flex items-center justify-center flex-shrink-0">
                      <Gamepad2 className="w-6 h-6 text-primary-600" />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900 text-base">Calming Games</p>
                      <p className="text-sm text-gray-600 mt-1">Relax with mini-games</p>
                    </div>
                  </div>
                </div>
                <div className="flex gap-4">
                  <button
                    onClick={handleNext}
                    className="flex-1 flex items-center justify-center gap-2 bg-primary-600 hover:bg-primary-500 text-white font-semibold py-3.5 rounded-xl text-base"
                  >
                    Start Your Journey <ArrowRight className="w-5 h-5" />
                  </button>
                  <button
                    onClick={handleSkip}
                    className="px-6 py-3.5 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 font-medium"
                  >
                    Skip for now
                  </button>
                </div>
              </div>
              <div className="md:w-1/2 relative h-72 md:h-auto min-h-[320px] order-1 md:order-2">
                <Image
                  src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&h=600&fit=crop"
                  alt="Mood tracking"
                  fill
                  className="object-cover"
                />
                <div className="absolute bottom-6 right-6 bg-white/95 backdrop-blur px-4 py-2 rounded-xl shadow flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-green-500" />
                  <span className="text-sm font-medium text-gray-700">Mood Stable</span>
                </div>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden flex flex-col md:flex-row min-h-[480px]">
              <div className="md:w-[38%] bg-gradient-to-b from-primary-700 to-primary-900 p-10 md:p-14 flex flex-col justify-between">
                <div>
                  <Link href="/" className="flex items-center gap-3 mb-12">
                    <Brain className="w-9 h-9 text-white" />
                    <span className="font-bold text-white text-xl">FeMental</span>
                  </Link>
                  <div className="flex gap-2 mb-10">
                    {Array.from({ length: 3 }).map((_, i) => (
                      <div key={i} className={`h-2 rounded-full ${i < 2 ? 'w-10 bg-white' : 'w-2 bg-white/40'}`} />
                    ))}
                  </div>
                  <h2 className="text-2xl md:text-3xl font-bold text-white mb-3">Make it yours.</h2>
                  <p className="text-white/90 text-base leading-relaxed">
                    Customize your experience to create a safe space that resonates with your mood and personality. You can change this later in settings.
                  </p>
                </div>
              </div>
              <div className="flex-1 p-10 md:p-14 flex flex-col justify-center">
                <h1 className="text-3xl font-bold text-gray-900 mb-2">Personalize Your Space</h1>
                <p className="text-gray-600 text-base mb-8">Choose a theme that makes you feel most at home.</p>
                <div className="grid grid-cols-3 gap-5 mb-10">
                  {themes.map((t) => (
                    <button
                      key={t.id}
                      onClick={() => setSelectedTheme(t.id)}
                      className={`p-5 rounded-xl border-2 transition-all text-left ${
                        selectedTheme === t.id
                          ? 'border-primary-600 bg-primary-50/50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className={`h-20 rounded-lg bg-gradient-to-br ${t.gradient} mb-4 opacity-80`} />
                      <p className="font-semibold text-gray-900">{t.name}</p>
                      <p className="text-sm text-gray-500 mt-1">{t.desc}</p>
                    </button>
                  ))}
                </div>
                <div className="flex justify-between items-center">
                  <button
                    onClick={handleSkip}
                    className="text-gray-500 hover:text-gray-700 font-medium"
                  >
                    Skip for now
                  </button>
                  <button
                    onClick={handleNext}
                    disabled={loading}
                    className="flex items-center gap-2 bg-primary-600 hover:bg-primary-500 disabled:opacity-50 text-white font-semibold py-3.5 px-8 rounded-xl text-base"
                  >
                    {loading ? <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Save and Enter Dashboard'} <ArrowRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {step > 1 && step < 4 && (
        <div className="px-8 pb-8">
          <button
            onClick={() => setStep(step - 1)}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 font-medium"
          >
            <ArrowLeft className="w-5 h-5" /> Back
          </button>
        </div>
      )}
    </div>
  );
}
