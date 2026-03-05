'use client';

import { useState, useEffect } from 'react';
import { Loader2, MessageCircle, Shield } from 'lucide-react';
import { userApi } from '@/lib/api';

export default function SettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [hasOptedInHaven, setHasOptedInHaven] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const res = await userApi.getMe();
        if (res.success && res.data) {
          const u = res.data as { hasOptedInHaven?: boolean };
          setHasOptedInHaven(u.hasOptedInHaven ?? false);
        }
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Failed to load settings');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleHavenToggle = async (checked: boolean) => {
    setSaving(true);
    setError('');
    try {
      const res = await userApi.updateHavenOpt(checked);
      if (res.success) {
        setHasOptedInHaven(res.data.hasOptedInHaven);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to update');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[200px]">
        <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 w-full max-w-5xl mx-auto">
      <h1 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">Settings</h1>
      <p className="text-gray-600 text-sm sm:text-base mb-6">Manage your preferences.</p>

      {error && (
        <div className="mb-4 p-3 rounded-lg bg-red-50 text-red-700 text-sm">{error}</div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex gap-3">
            <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center flex-shrink-0">
              <MessageCircle className="w-5 h-5 text-primary-600" />
            </div>
            <div>
              <h2 className="font-semibold text-gray-900">Haven Pal</h2>
              <p className="text-sm text-gray-600 mt-0.5">
                Allow other students to message you for anonymous peer support. You must enable this to find and chat with Haven Pals.
              </p>
            </div>
          </div>
          <label className="relative inline-flex items-center cursor-pointer flex-shrink-0">
            <input
              type="checkbox"
              checked={hasOptedInHaven}
              onChange={(e) => handleHavenToggle(e.target.checked)}
              disabled={saving}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600" />
            {saving && (
              <Loader2 className="w-4 h-4 animate-spin text-primary-600 absolute right-1" />
            )}
          </label>
        </div>
        <div className="mt-4 flex items-center gap-2 text-xs text-gray-500">
          <Shield className="w-4 h-4 flex-shrink-0" />
          <span>Your identity stays anonymous. No real names or emails are shared.</span>
        </div>
      </div>
    </div>
  );
}
