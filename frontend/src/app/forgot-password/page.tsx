'use client';

import Link from 'next/link';
import { useState } from 'react';
import { RotateCcw, Mail, ArrowLeft, ArrowRight } from 'lucide-react';
import AuthLayout from '@/components/AuthLayout';
import { authApi } from '@/lib/api';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await authApi.forgotPassword({ email: email.trim().toLowerCase() });
      setSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      quote="We&apos;ve got your back."
      subquote="Reset your password and get back to your wellness journey."
    >
      <div className="mb-8">
        <div className="w-14 h-14 rounded-full bg-blue-100 flex items-center justify-center mb-4">
          <RotateCcw className="w-7 h-7 text-blue-600" />
        </div>
        <h1 className="text-2xl font-bold text-gray-900 mb-1">Reset Your Password</h1>
        <p className="text-gray-600 text-sm">
          Enter your university email to receive a reset link.
        </p>
      </div>

      {success ? (
        <div className="space-y-6">
          <div className="p-4 rounded-xl bg-green-50 border border-green-100 flex items-start gap-3">
            <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
              <Mail className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="font-medium text-green-800">Check your email</p>
              <p className="text-sm text-green-700 mt-1">
                If an account exists for <strong>{email}</strong>, you&apos;ll receive a password reset link shortly.
                The link expires in 1 hour.
              </p>
            </div>
          </div>
          <Link
            href="/login"
            className="w-full flex items-center justify-center gap-2 text-primary-600 hover:text-primary-700 font-semibold py-3"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Login
          </Link>
        </div>
      ) : (
        <>
          {error && (
            <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-100 text-red-700 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">University Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  required
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 text-gray-900 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500 transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 bg-primary-600 hover:bg-primary-500 disabled:opacity-60 text-white font-semibold py-3 rounded-xl transition-all duration-200 hover:shadow-glow"
            >
              {loading ? (
                <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <span>Send Reset Link</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        </>
      )}

      <p className="text-center text-sm text-gray-600 mt-8">
        <Link href="/login" className="inline-flex items-center gap-2 text-gray-700 hover:text-gray-900 font-medium">
          <ArrowLeft className="w-4 h-4" />
          Back to Login
        </Link>
      </p>

      <p className="text-center text-xs text-gray-400 mt-6">
        © 2024 FeMental. Caring for student minds.
      </p>
    </AuthLayout>
  );
}
