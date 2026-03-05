'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Eye, EyeOff, ArrowRight, Check } from 'lucide-react';
import AuthLayout from '@/components/AuthLayout';
import { authApi } from '@/lib/api';
import { setAuth } from '@/lib/auth';

const years = [
  { label: '1st Year', value: 1 },
  { label: '2nd Year', value: 2 },
  { label: '3rd Year', value: 3 },
  { label: '4th Year', value: 4 },
  { label: 'Postgraduate', value: 5 },
];

const perks = [
  'Free mood tracking & check-ins',
  'Access to peer support groups',
  'Book certified counsellors',
];

export default function SignupPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    university: '',
    year: '',
    password: '',
    confirmPassword: '',
  });
  const [showPw, setShowPw] = useState(false);
  const [showCPw, setShowCPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState('');

  const set = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    setLoading(true);
    try {
      const yearNum = form.year ? parseInt(form.year, 10) : undefined;
      const res = await authApi.register({
        email: form.email.trim().toLowerCase(),
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        password: form.password,
        university: form.university.trim(),
        yearOfStudy: yearNum,
      });
      if (res.success && res.data) {
        sessionStorage.setItem(`verify-expires-${res.data.user.email}`, res.data.expiresAt);
        router.push(`/verify-email?email=${encodeURIComponent(res.data.user.email)}`);
        router.refresh();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    'w-full px-3 py-2.5 rounded-xl border border-gray-200 text-gray-900 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500 transition-all bg-white';

  return (
    <AuthLayout
      wide
      quote="Your wellness journey starts here."
      subquote="Join thousands of students building healthier campus lives."
    >
      {/* Heading */}
      <div className="mb-4">
        <h1 className="text-2xl font-bold text-gray-900 mb-0.5">Create your account</h1>
        <p className="text-gray-500 text-sm">Free forever for students. No credit card needed.</p>
      </div>

      {/* Perks */}
      <ul className="flex flex-wrap gap-x-4 gap-y-1 mb-4">
        {perks.map((p) => (
          <li key={p} className="flex items-center gap-1.5 text-xs text-gray-500">
            <span className="w-4 h-4 rounded-full bg-primary-100 flex items-center justify-center flex-shrink-0">
              <Check className="w-2.5 h-2.5 text-primary-600" />
            </span>
            {p}
          </li>
        ))}
      </ul>

      {/* Google SSO */}
      <button
        type="button"
        className="w-full flex items-center justify-center gap-3 px-4 py-2.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 font-medium text-sm transition-all duration-200 shadow-sm hover:shadow mb-4"
      >
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
          <path d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.874 2.684-6.615z" fill="#4285F4"/>
          <path d="M9 18c2.43 0 4.467-.806 5.956-2.184l-2.908-2.258c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z" fill="#34A853"/>
          <path d="M3.964 10.707A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.707V4.961H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.039l3.007-2.332z" fill="#FBBC05"/>
          <path d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.96L3.964 7.293C4.672 5.163 6.656 3.58 9 3.58z" fill="#EA4335"/>
        </svg>
        Sign up with Google
      </button>

      {/* Divider */}
      <div className="flex items-center gap-3 mb-4">
        <div className="flex-1 h-px bg-gray-100" />
        <span className="text-gray-400 text-xs uppercase tracking-widest">or fill in your details</span>
        <div className="flex-1 h-px bg-gray-100" />
      </div>

      {/* Error */}
      {error && (
        <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-100 text-red-700 text-sm">
          {error}
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-3">
        {/* Name row */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">First Name</label>
            <input type="text" value={form.firstName} onChange={set('firstName')} placeholder="Amara" required className={inputClass} />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Last Name</label>
            <input type="text" value={form.lastName} onChange={set('lastName')} placeholder="Osei" required className={inputClass} />
          </div>
        </div>

        {/* Email */}
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Email</label>
          <input type="email" value={form.email} onChange={set('email')} placeholder="name@example.com" required className={inputClass} />
        </div>

        {/* University + Year row */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">University</label>
            <input type="text" value={form.university} onChange={set('university')} placeholder="e.g. University of Cape Town" required className={inputClass} />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Year of Study</label>
            <select value={form.year} onChange={set('year')} className={`${inputClass} text-gray-500`}>
              <option value="">Select year (optional)</option>
              {years.map((y) => <option key={y.value} value={y.value} className="text-gray-900">{y.label}</option>)}
            </select>
          </div>
        </div>

        {/* Password + Confirm */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Password</label>
            <div className="relative">
              <input type={showPw ? 'text' : 'password'} value={form.password} onChange={set('password')} placeholder="Min. 8 chars" required minLength={8} className={`${inputClass} pr-10`} />
              <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Confirm Password</label>
            <div className="relative">
              <input type={showCPw ? 'text' : 'password'} value={form.confirmPassword} onChange={set('confirmPassword')} placeholder="Repeat password" required className={`${inputClass} pr-10`} />
              <button type="button" onClick={() => setShowCPw(!showCPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                {showCPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>

        {/* Terms */}
        <label className="flex items-center gap-2.5 cursor-pointer select-none">
          <div onClick={() => setAgreed(!agreed)} className={`w-4 h-4 rounded border-2 flex-shrink-0 flex items-center justify-center transition-all ${agreed ? 'bg-primary-600 border-primary-600' : 'border-gray-300 bg-white'}`}>
            {agreed && <Check className="w-2.5 h-2.5 text-white" />}
          </div>
          <span className="text-xs text-gray-500">
            I agree to the{' '}
            <Link href="/terms" className="text-primary-600 hover:underline font-medium">Terms</Link>
            {' '}and{' '}
            <Link href="/privacy" className="text-primary-600 hover:underline font-medium">Privacy Policy</Link>
          </span>
        </label>

        {/* Submit */}
        <button type="submit" disabled={loading || !agreed} className="w-full flex items-center justify-center gap-2 bg-primary-600 hover:bg-primary-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-2.5 rounded-xl transition-all duration-200 hover:shadow-glow">
          {loading
            ? <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            : <><span>Create Account</span><ArrowRight className="w-4 h-4" /></>}
        </button>
      </form>

      {/* Footer */}
      <p className="text-center text-xs text-gray-500 mt-4">
        Already have an account?{' '}
        <Link href="/login" className="text-primary-600 hover:text-primary-700 font-semibold">Sign in</Link>
      </p>
      <p className="text-center text-[10px] text-gray-300 mt-2 uppercase tracking-widest">© 2025 FeMental Wellness</p>
    </AuthLayout>
  );
}
