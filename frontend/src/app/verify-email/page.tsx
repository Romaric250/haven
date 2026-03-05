'use client';

import Link from 'next/link';
import { Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState, useEffect, useRef } from 'react';
import { ArrowRight, Lock, Mail } from 'lucide-react';
import AuthLayout from '@/components/AuthLayout';
import { authApi } from '@/lib/api';
import { setAuth } from '@/lib/auth';

function VerifyEmailContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const emailParam = searchParams.get('email') || '';
  const [email, setEmail] = useState('');
  const [code, setCode] = useState<string[]>(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [error, setError] = useState('');
  const [expiresAt, setExpiresAt] = useState<Date | null>(null);
  const [timeLeft, setTimeLeft] = useState('');
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    setEmail(emailParam);
    if (emailParam) {
      const stored = sessionStorage.getItem(`verify-expires-${emailParam}`);
      if (stored) setExpiresAt(new Date(stored));
    } else if (typeof window !== 'undefined') {
      router.replace('/login');
    }
  }, [emailParam, router]);

  useEffect(() => {
    if (!expiresAt) return;
    const tick = () => {
      const now = new Date();
      const diff = expiresAt.getTime() - now.getTime();
      if (diff <= 0) {
        setTimeLeft('00:00');
        return;
      }
      const m = Math.floor(diff / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setTimeLeft(`${Math.floor(m / 10)}${m % 10}:${Math.floor(s / 10)}${s % 10}`);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [expiresAt]);

  const handleCodeChange = (index: number, value: string) => {
    if (value.length > 1) {
      value = value.slice(-1);
    }
    if (!/^\d*$/.test(value)) return;
    const next = [...code];
    next[index] = value;
    setCode(next);
    setError('');
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !code[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    const next = [...code];
    for (let i = 0; i < pasted.length; i++) {
      next[i] = pasted[i];
    }
    setCode(next);
    setError('');
    const focusIdx = Math.min(pasted.length, 5);
    inputRefs.current[focusIdx]?.focus();
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    const fullCode = code.join('');
    if (fullCode.length !== 6) {
      setError('Please enter the full 6-digit code');
      return;
    }
    if (!email) {
      setError('Email is missing. Please go back to signup or login.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await authApi.verifyEmail({ email: email.trim().toLowerCase(), code: fullCode });
      if (res.success && res.data) {
        setAuth(res.data.accessToken, res.data.refreshToken, res.data.user);
        router.push(res.data.user.hasCompletedOnboarding ? '/dashboard' : '/onboarding');
        router.refresh();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid or expired code. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (!email) return;
    setResendLoading(true);
    setError('');
    try {
      const res = await authApi.resendVerification({ email: email.trim().toLowerCase() });
      if (res.success && res.data?.expiresAt) {
        setExpiresAt(new Date(res.data.expiresAt));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to resend code.');
    } finally {
      setResendLoading(false);
    }
  };

  const emailDomain = email ? (email.includes('@') ? `@${email.split('@')[1]}` : '') : '@uni.edu';

  return (
    <AuthLayout
      quote="Almost there."
      subquote="Verify your email to access your wellness dashboard."
    >
      <div className="mb-6">
        <div className="w-14 h-14 rounded-full bg-blue-100 flex items-center justify-center mb-4">
          <div className="relative">
            <Lock className="w-7 h-7 text-blue-600" />
            <Mail className="w-4 h-4 text-blue-500 absolute -bottom-1 -right-1 bg-white rounded-full p-0.5" />
          </div>
        </div>
        <h1 className="text-2xl font-bold text-gray-900 mb-1">Verify Your Identity</h1>
        <p className="text-gray-600 text-sm">
          We&apos;ve sent a 6-digit verification code to your university email ending in {emailDomain}
        </p>
      </div>

      {error && (
        <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-100 text-red-700 text-sm">
          {error}
        </div>
      )}

      <form onSubmit={handleVerify} className="space-y-6">
        <div className="flex gap-2 justify-center" onPaste={handlePaste}>
          {code.map((digit, i) => (
            <input
              key={i}
              ref={(el) => { inputRefs.current[i] = el; }}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={digit}
              onChange={(e) => handleCodeChange(i, e.target.value)}
              onKeyDown={(e) => handleKeyDown(i, e)}
              className="w-11 h-12 text-center text-lg font-semibold rounded-lg border border-gray-200 text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            />
          ))}
        </div>

        <button
          type="submit"
          disabled={loading || code.join('').length !== 6}
          className="w-full flex items-center justify-center gap-2 bg-primary-600 hover:bg-primary-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-xl transition-all duration-200 hover:shadow-glow"
        >
          {loading ? (
            <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <>
              <span>Verify Account</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>

        <div className="text-center space-y-1">
          <p className="text-sm text-gray-600">
            Didn&apos;t receive the code?{' '}
            <button
              type="button"
              onClick={handleResend}
              disabled={resendLoading}
              className="text-primary-600 hover:text-primary-700 font-medium disabled:opacity-50"
            >
              Resend Code
            </button>
          </p>
          {timeLeft && (
            <p className="text-xs text-gray-500">Code expires in {timeLeft}</p>
          )}
        </div>
      </form>

      <p className="text-center text-xs text-gray-500 mt-6">
        <Link href="/login" className="text-gray-500 hover:text-gray-700">
          ? Need help verifying?
        </Link>
      </p>

      <p className="text-center text-xs text-gray-400 mt-4">
        © 2025 FeMental Wellness
      </p>
    </AuthLayout>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#f5f4f8] flex items-center justify-center"><span className="w-8 h-8 border-2 border-primary-500/30 border-t-primary-500 rounded-full animate-spin" /></div>}>
      <VerifyEmailContent />
    </Suspense>
  );
}
