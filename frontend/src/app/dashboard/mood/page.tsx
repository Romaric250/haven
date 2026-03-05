'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Cloud,
  Sun,
  CloudRain,
  CloudLightning,
  CloudSun,
  BookOpen,
  MessageCircle,
  Gamepad2,
  ChevronRight,
  Lock,
} from 'lucide-react';
import { getStoredUser } from '@/lib/auth';
import { moodApi, type Recommendation, type MoodEntry } from '@/lib/api';

const MOOD_OPTIONS = [
  { value: 5, label: 'Great', icon: Sun },
  { value: 4, label: 'Good', icon: CloudSun },
  { value: 3, label: 'Okay', icon: Cloud },
  { value: 2, label: 'Poor', icon: CloudRain },
  { value: 1, label: 'Bad', icon: CloudLightning },
];

const ICON_MAP: Record<string, typeof BookOpen> = {
  journal: BookOpen,
  haven: MessageCircle,
  game: Gamepad2,
};

function formatMoodTime(d: string) {
  const date = new Date(d);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  if (diff < 60 * 60 * 1000) return `${Math.floor(diff / 60000)}m ago`;
  if (diff < 24 * 60 * 60 * 1000) return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  if (diff < 48 * 60 * 60 * 1000) return 'Yesterday';
  return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

export default function MoodPage() {
  const user = getStoredUser() as { firstName?: string } | null;
  const firstName = user?.firstName || 'there';

  const [selectedMood, setSelectedMood] = useState<number | null>(null);
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [successBanner, setSuccessBanner] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [moodEntries, setMoodEntries] = useState<MoodEntry[]>([]);
  const [loadingEntries, setLoadingEntries] = useState(true);

  useEffect(() => {
    moodApi.getEntries({ limit: 50 }).then((res) => {
      if (res.success && res.data) setMoodEntries(res.data);
    }).catch(() => {}).finally(() => setLoadingEntries(false));
  }, []);

  useEffect(() => {
    if (selectedMood != null) {
      moodApi.getRecommendations(selectedMood, notes || undefined).then((res) => {
        if (res.success && res.data) setRecommendations(res.data);
      }).catch(() => setRecommendations([]));
    } else {
      setRecommendations([]);
    }
  }, [selectedMood, notes]);

  const handleLogMood = async () => {
    if (selectedMood == null) return;
    setSaving(true);
    setError(null);
    try {
      const res = await moodApi.create({
        preSessionMood: selectedMood,
        sessionType: 'none',
        notes: notes.trim() || undefined,
      });
      if (res.success) {
        setMoodEntries((prev) => [res.data!, ...prev]);
        setSuccessBanner(true);
        setSelectedMood(null);
        setNotes('');
        setTimeout(() => setSuccessBanner(false), 4000);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to log mood');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col min-h-0 p-4 sm:p-6">
      <div className="max-w-5xl w-full mx-auto">
        {successBanner && (
          <div className="mb-4 p-4 rounded-xl bg-green-50 border border-green-200 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
              <Sun className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="font-medium text-green-800">Mood logged</p>
              <p className="text-sm text-green-700">Your entry has been saved. See it below.</p>
            </div>
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            <div>
              <span className="inline-block px-3 py-1 rounded-full bg-primary-100 text-primary-700 text-xs font-medium mb-2">
                Daily Check-in
              </span>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
                How is your internal weather today?
              </h1>
              <p className="text-gray-600 mt-2">
                Take a moment to reflect on your current emotional state.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 sm:gap-3">
              {MOOD_OPTIONS.map(({ value, label, icon: Icon }) => (
                <button
                  key={value}
                  onClick={() => setSelectedMood(value)}
                  className={`p-3 sm:p-4 rounded-xl border-2 transition-all flex flex-col items-center gap-1 sm:gap-2 ${
                    selectedMood === value
                      ? 'border-primary-500 bg-primary-50 shadow-md'
                      : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-sm'
                  }`}
                >
                  <Icon className={`w-6 h-6 sm:w-8 sm:h-8 ${selectedMood === value ? 'text-primary-600' : 'text-gray-600'}`} />
                  <span className="text-xs sm:text-sm font-medium text-gray-900">{label}</span>
                </button>
              ))}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Add a brief note (optional)
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="What's contributing to your weather today?"
                className="w-full min-h-[100px] sm:min-h-[120px] p-4 rounded-xl border border-gray-200 bg-white text-gray-900 placeholder-gray-400 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 resize-y"
                rows={4}
              />
              <p className="mt-2 flex items-center gap-2 text-xs text-gray-500">
                <Lock className="w-3.5 h-3.5 flex-shrink-0" />
                Your private entries are encrypted and only visible to you.
              </p>
            </div>

            {error && <p className="text-sm text-red-600">{error}</p>}

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={handleLogMood}
                disabled={saving || selectedMood == null}
                className="flex-1 flex items-center justify-center gap-2 px-6 py-3.5 bg-primary-600 text-white rounded-xl font-medium hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {saving ? 'Logging...' : 'Log Mood'}
              </button>
              <Link
                href="/dashboard"
                className="px-6 py-3.5 text-center text-gray-600 hover:text-gray-900 font-medium"
              >
                Skip for now
              </Link>
            </div>

            <p className="text-sm text-gray-500 italic">
              Your emotions are like the weather; they change, and it&apos;s okay for it not to be sunny every day.
            </p>

            {recommendations.length > 0 && (
              <section className="pt-4 border-t border-gray-200">
                <h2 className="text-lg font-semibold text-gray-900 mb-3">Suggested for you</h2>
                <p className="text-sm text-gray-600 mb-4">
                  Based on how you&apos;re feeling, here are some activities that might help.
                </p>
                <div className="space-y-3">
                  {recommendations.map((rec) => {
                    const Icon = ICON_MAP[rec.icon] || BookOpen;
                    return (
                      <Link
                        key={rec.id}
                        href={rec.href}
                        className="flex items-center gap-3 sm:gap-4 p-4 rounded-xl bg-white border border-gray-200 hover:border-primary-200 hover:shadow-md transition-all group"
                      >
                        <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-primary-100 flex items-center justify-center flex-shrink-0">
                          <Icon className="w-5 h-5 sm:w-6 sm:h-6 text-primary-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-gray-900">{rec.title}</p>
                          <p className="text-sm text-gray-600 truncate">{rec.description}</p>
                        </div>
                        <span className="text-primary-600 font-medium text-sm group-hover:text-primary-700 flex items-center gap-1 flex-shrink-0">
                          {rec.action}
                          <ChevronRight className="w-4 h-4" />
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </section>
            )}
          </div>

          <div className="lg:col-span-1">
            <div className="rounded-xl border border-primary-200 bg-gradient-to-br from-primary-50/80 to-purple-50/60 p-4 sm:p-6 shadow-sm sticky top-4">
              <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <span className="w-1 h-5 rounded-full bg-primary-500" />
                Recent moods
              </h2>
              {loadingEntries ? (
                <p className="text-sm text-gray-600">Loading...</p>
              ) : moodEntries.length === 0 ? (
                <p className="text-sm text-gray-600">No moods logged yet. Log your first above.</p>
              ) : (
                <div className="space-y-2 max-h-[400px] overflow-y-auto">
                  {moodEntries.map((e) => {
                    const opt = MOOD_OPTIONS.find((m) => m.value === e.preSessionMood);
                    const MoodIcon = opt?.icon ?? Cloud;
                    const moodColors: Record<number, string> = {
                      5: 'from-amber-400/20 to-yellow-500/20 border-amber-200',
                      4: 'from-sky-400/20 to-blue-500/20 border-sky-200',
                      3: 'from-slate-400/20 to-gray-500/20 border-slate-200',
                      2: 'from-blue-400/20 to-indigo-500/20 border-blue-200',
                      1: 'from-violet-400/20 to-purple-600/20 border-violet-200',
                    };
                    const iconColors: Record<number, string> = {
                      5: 'text-amber-600',
                      4: 'text-sky-600',
                      3: 'text-slate-600',
                      2: 'text-blue-600',
                      1: 'text-violet-600',
                    };
                    const bg = moodColors[e.preSessionMood] ?? moodColors[3];
                    const iconCl = iconColors[e.preSessionMood] ?? iconColors[3];
                    return (
                      <div key={e.id} className={`rounded-lg border bg-gradient-to-r ${bg} p-3 transition-all hover:shadow-sm`}>
                        <div className="flex items-center justify-between gap-2">
                          <MoodIcon className={`w-5 h-5 ${iconCl}`} />
                          <span className="text-xs text-gray-600 flex-shrink-0">{formatMoodTime(e.timestamp)}</span>
                        </div>
                        <p className="text-sm font-semibold text-gray-900 mt-0.5">
                          {opt?.label ?? e.preSessionMood}/5
                        </p>
                        {e.notes && (
                          <p className="text-xs text-gray-600 truncate mt-1">{e.notes}</p>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
