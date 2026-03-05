'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  BookOpen,
  Plus,
  ChevronRight,
  Lock,
  Sparkles,
  Waves,
  TrendingUp,
  Heart,
  Wind,
  X,
  Bell,
  Sun,
  CloudSun,
  Cloud,
  CloudRain,
  CloudLightning,
  BarChart3,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { getStoredUser } from '@/lib/auth';
import { journalApi, type JournalEntry } from '@/lib/api';

const MOOD_OPTIONS = [
  { value: 1, label: 'Bad', icon: CloudLightning },
  { value: 2, label: 'Poor', icon: CloudRain },
  { value: 3, label: 'Okay', icon: Cloud },
  { value: 4, label: 'Good', icon: CloudSun },
  { value: 5, label: 'Great', icon: Sun },
];
const CATEGORY_CONFIG: Record<string, { icon: typeof Waves; gradient: string; label: string }> = {
  Reflection: { icon: Waves, gradient: 'from-blue-500 to-cyan-500', label: 'Reflection' },
  Growth: { icon: TrendingUp, gradient: 'from-purple-500 to-violet-600', label: 'Growth' },
  Mindset: { icon: Heart, gradient: 'from-pink-500 to-rose-500', label: 'Mindset' },
  Release: { icon: Wind, gradient: 'from-teal-500 to-emerald-500', label: 'Release' },
};

function formatDate(d: string) {
  const date = new Date(d);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  if (diff < 24 * 60 * 60 * 1000) return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  if (diff < 48 * 60 * 60 * 1000) return 'Yesterday';
  return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

function formatDateFull(d: string) {
  return new Date(d).toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function buildJournalChartData(entries: JournalEntry[], days = 14) {
  const data: { date: string; day: string; count: number }[] = [];
  const now = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().slice(0, 10);
    const count = entries.filter((e) => e.createdAt.slice(0, 10) === dateStr).length;
    data.push({
      date: dateStr,
      day: d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
      count,
    });
  }
  return data;
}

function groupByTime(entries: JournalEntry[]) {
  const today: JournalEntry[] = [];
  const yesterday: JournalEntry[] = [];
  const earlier: JournalEntry[] = [];
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();

  for (const e of entries) {
    const t = new Date(e.createdAt).getTime();
    if (t >= todayStart) today.push(e);
    else if (t >= todayStart - 24 * 60 * 60 * 1000) yesterday.push(e);
    else earlier.push(e);
  }
  return { today, yesterday, earlier };
}

export default function JournalPage() {
  const user = getStoredUser() as { firstName?: string } | null;
  const firstName = user?.firstName || 'there';

  const [prompts, setPrompts] = useState<Record<string, string[]>>({});
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [showNewEntryModal, setShowNewEntryModal] = useState(false);
  const [modalStep, setModalStep] = useState<'prompt' | 'write'>('prompt');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedPrompt, setSelectedPrompt] = useState<string | null>(null);
  const [content, setContent] = useState('');
  const [preMood, setPreMood] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [showPostMoodModal, setShowPostMoodModal] = useState(false);
  const [pendingPostMood, setPendingPostMood] = useState<number | null>(null);
  const [reflectionInsight, setReflectionInsight] = useState<string | null>(null);
  const [showInsightModal, setShowInsightModal] = useState(false);
  const [viewingEntry, setViewingEntry] = useState<JournalEntry | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const [promptsRes, entriesRes] = await Promise.all([
          journalApi.getPrompts(),
          journalApi.getEntries({ limit: 50 }),
        ]);
        if (promptsRes.success && promptsRes.data) setPrompts(promptsRes.data);
        if (entriesRes.success && entriesRes.data) setEntries(entriesRes.data);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Failed to load');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const openNewEntry = () => {
    setSelectedCategory(null);
    setSelectedPrompt(null);
    setContent('');
    setPreMood(null);
    setModalStep('prompt');
    setShowNewEntryModal(true);
    setShowPostMoodModal(false);
    setReflectionInsight(null);
  };

  const closeNewEntry = () => {
    setShowNewEntryModal(false);
    setModalStep('prompt');
    setSelectedCategory(null);
    setSelectedPrompt(null);
    setContent('');
  };

  const handleSelectPrompt = (category: string, promptText: string) => {
    setSelectedCategory(category);
    setSelectedPrompt(promptText);
    setContent('');
    setPreMood(null);
    setModalStep('write');
  };

  const handleBackToPrompts = () => {
    setModalStep('prompt');
    setSelectedCategory(null);
    setSelectedPrompt(null);
    setContent('');
  };

  const handleSave = () => {
    if (!selectedCategory || !selectedPrompt || !content.trim()) return;
    setShowPostMoodModal(true);
  };

  const doSave = async (moodAfter?: number) => {
    if (!selectedCategory || !selectedPrompt || !content.trim()) return;
    setSaving(true);
    setError(null);
    try {
      const res = await journalApi.create({
        promptCategory: selectedCategory,
        promptText: selectedPrompt,
        content: content.trim(),
        isPrivate: true,
        moodBefore: preMood ?? undefined,
        moodAfter,
      });
      if (res.success) {
        setEntries((prev) => [res.data!, ...prev]);
        setShowPostMoodModal(false);
        setReflectionInsight(res.reflectionInsight ?? null);
        setShowInsightModal(true);
        closeNewEntry();
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmPostMood = async () => {
    await doSave(pendingPostMood ?? 3);
  };

  const handleSkipPostMood = async () => {
    await doSave();
  };

  const { today, yesterday, earlier } = groupByTime(entries);
  const chartData = buildJournalChartData(entries);

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center p-8">
        <span className="w-10 h-10 border-2 border-primary-500/30 border-t-primary-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col min-h-0 p-4 sm:p-6">
      <div className="max-w-6xl w-full mx-auto flex flex-col lg:flex-row gap-6 lg:gap-8">
        <div className="flex-1 min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Reflections</h1>
              <p className="text-gray-600 mt-1">Your private space for growth.</p>
            </div>
            <div className="flex items-center gap-2">
              <button className="p-2 rounded-lg hover:bg-gray-100 text-gray-600" title="Notifications">
                <Bell className="w-5 h-5" />
              </button>
              <button
                onClick={openNewEntry}
                className="flex items-center gap-2 px-4 py-2.5 bg-primary-600 text-white rounded-xl font-medium hover:bg-primary-700 transition-colors"
              >
                <Plus className="w-5 h-5" />
                New Entry
              </button>
            </div>
          </div>

          <section className="mb-6 sm:mb-8">
            <div className="flex items-center gap-2 mb-3">
              <BarChart3 className="w-5 h-5 text-primary-600" />
              <h2 className="font-semibold text-gray-900">Journal Activity</h2>
            </div>
            <div className="rounded-xl border border-violet-200 bg-gradient-to-br from-white via-violet-50/30 to-fuchsia-50/30 shadow-sm p-4 sm:p-6">
              <div className="h-48 sm:h-56">
                {chartData.some((d) => d.count > 0) ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 8, right: 8, left: -10, bottom: 0 }}>
                      <defs>
                        <linearGradient id="journalBarGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.9} />
                          <stop offset="100%" stopColor="#a855f7" stopOpacity={0.6} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e9d5ff" vertical={false} />
                      <XAxis dataKey="day" tick={{ fontSize: 10, fill: '#6b7280' }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: '#6b7280' }} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'rgba(255,255,255,0.95)',
                          border: '1px solid rgba(139,92,246,0.2)',
                          borderRadius: '8px',
                          fontSize: '12px',
                        }}
                        formatter={(value) => {
                          const v = (value as number | undefined) ?? 0;
                          return `${v} ${v === 1 ? 'entry' : 'entries'}`;
                        }}
                        labelFormatter={(_, payload) => payload?.[0]?.payload?.day}
                      />
                      <Bar dataKey="count" fill="url(#journalBarGradient)" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-gray-500 text-sm rounded-lg bg-violet-50/30">
                    Start journaling to see your activity
                  </div>
                )}
              </div>
            </div>
          </section>

          <section className="mb-6 sm:mb-8">
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="w-5 h-5 text-primary-600" />
              <h2 className="font-semibold text-gray-900">Daily Focus</h2>
            </div>
            <div className="rounded-xl border border-primary-200 bg-gradient-to-br from-white to-primary-50/40 p-4 sm:p-6 shadow-sm">
              <p className="text-gray-700 mb-2">
                Good morning, {firstName}. How are you feeling right now?
              </p>
              <p className="text-sm text-gray-500 mb-4">
                Taking a moment to check in with yourself can set a positive tone for the rest of your day.
              </p>
              <Link
                href="/dashboard/mood"
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-primary-100 text-primary-700 rounded-xl font-medium hover:bg-primary-200 transition-colors"
              >
                Log mood
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
          </section>

          <section className="mb-6 sm:mb-8">
            <h2 className="font-semibold text-gray-900 mb-4">Explore Prompts</h2>
            <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2">
              {Object.entries(prompts).map(([cat, promptsList]) => {
                const config = CATEGORY_CONFIG[cat] || CATEGORY_CONFIG.Reflection;
                const Icon = config.icon;
                const firstPrompt = promptsList[0] || 'Start reflecting';
                return (
                  <button
                    key={cat}
                    onClick={() => {
                      setSelectedCategory(cat);
                      setSelectedPrompt(firstPrompt);
                      setContent('');
                      setPreMood(null);
                      setModalStep('write');
                      setShowNewEntryModal(true);
                    }}
                    className={`text-left p-4 sm:p-5 rounded-xl bg-gradient-to-br ${config.gradient} text-white shadow-sm hover:shadow-md transition-all flex flex-col`}
                  >
                    <Icon className="w-6 h-6 sm:w-8 sm:h-8 mb-2 sm:mb-3 opacity-90" />
                    <span className="font-semibold">{config.label}</span>
                    <span className="text-sm opacity-90 mt-1 line-clamp-2">{firstPrompt}</span>
                    <ChevronRight className="w-5 h-5 text-white/80 self-end mt-2" />
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        <aside className="w-full lg:w-80 flex-shrink-0">
          <div className="rounded-xl border border-violet-200 bg-gradient-to-br from-white via-violet-50/40 to-fuchsia-50/30 p-4 sm:p-6 shadow-sm lg:sticky lg:top-4">
            <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <span className="w-1 h-5 rounded-full bg-violet-500" />
              Journal History
            </h2>
            <div className="flex gap-3 mb-4">
              <div className="flex-1 p-3 rounded-xl bg-violet-100/80 border border-violet-200/60 flex flex-col items-center">
                <span className="text-2xl font-bold text-violet-600">{entries.length}</span>
                <span className="text-xs text-gray-600">Entries</span>
              </div>
            </div>
            <div className="space-y-3 max-h-[350px] sm:max-h-[400px] overflow-y-auto pr-1">
              {entries.length === 0 ? (
                <p className="text-sm text-gray-500 py-4">No entries yet. Start with a reflection.</p>
              ) : (
                <>
                  {today.length > 0 && (
                    <div>
                      <p className="text-xs font-semibold text-violet-600 uppercase tracking-wider mb-2">Today</p>
                      {today.map((e) => (
                          <button
                            key={e.id}
                            onClick={() => setViewingEntry(e)}
                            className="w-full text-left p-3 rounded-xl border border-violet-100 bg-white/80 hover:bg-white hover:border-violet-200 hover:shadow-md transition-all mb-2 last:mb-0"
                          >
                            <p className="text-xs text-gray-500">{formatDate(e.createdAt)}</p>
                            <p className="font-medium text-gray-900 text-sm truncate mt-0.5">{e.promptText}</p>
                            <p className="text-xs text-gray-500 truncate mt-1">{e.content.slice(0, 50)}...</p>
                            <span className="text-xs text-primary-600 font-medium mt-1 inline-block">View →</span>
                          </button>
                      ))}
                    </div>
                  )}
                  {yesterday.length > 0 && (
                    <div>
                      <p className="text-xs font-semibold text-violet-600 uppercase tracking-wider mb-2">Yesterday</p>
                      {yesterday.map((e) => (
                        <button
                          key={e.id}
                          onClick={() => setViewingEntry(e)}
                          className="w-full text-left p-3 rounded-xl border border-violet-100 bg-white/80 hover:bg-white hover:border-violet-200 hover:shadow-md transition-all mb-2 last:mb-0"
                        >
                          <p className="text-xs text-gray-500">{formatDate(e.createdAt)}</p>
                          <p className="font-medium text-gray-900 text-sm truncate mt-0.5">{e.promptText}</p>
                          <span className="text-xs text-primary-600 font-medium mt-1 inline-block">View →</span>
                        </button>
                      ))}
                    </div>
                  )}
                  {earlier.length > 0 && (
                    <div>
                      <p className="text-xs font-semibold text-violet-600 uppercase tracking-wider mb-2">Earlier</p>
                      {earlier.slice(0, 8).map((e) => (
                        <button
                          key={e.id}
                          onClick={() => setViewingEntry(e)}
                          className="w-full text-left p-3 rounded-xl border border-violet-100 bg-white/80 hover:bg-white hover:border-violet-200 hover:shadow-md transition-all mb-2 last:mb-0"
                        >
                          <p className="text-xs text-gray-500">{formatDate(e.createdAt)}</p>
                          <p className="font-medium text-gray-900 text-sm truncate mt-0.5">{e.promptText}</p>
                          <span className="text-xs text-primary-600 font-medium mt-1 inline-block">View →</span>
                        </button>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </aside>
      </div>

      {/* New Entry Modal */}
      {showNewEntryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 overflow-y-auto" onClick={(e) => e.target === e.currentTarget && !saving && !showPostMoodModal && closeNewEntry()}>
          <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto my-auto" onClick={(e) => e.stopPropagation()}>
            <div className="sticky top-0 bg-white border-b border-gray-200 px-4 sm:px-6 py-4 flex items-center justify-between">
              <h2 className="font-semibold text-gray-900">
                {modalStep === 'prompt' ? 'Choose a prompt' : 'New entry'}
              </h2>
              <button onClick={closeNewEntry} className="p-2 rounded-lg hover:bg-gray-100 text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 sm:p-6">
              {modalStep === 'prompt' ? (
                <div className="grid gap-3 sm:grid-cols-2">
                  {Object.entries(prompts).map(([cat, promptsList]) => {
                    const config = CATEGORY_CONFIG[cat] || CATEGORY_CONFIG.Reflection;
                    const Icon = config.icon;
                    return (
                      <div key={cat} className="space-y-2">
                        <p className="text-sm font-medium text-gray-600">{config.label}</p>
                        {promptsList.map((p) => (
                          <button
                            key={p}
                            onClick={() => handleSelectPrompt(cat, p)}
                            className={`w-full text-left p-3 sm:p-4 rounded-xl bg-gradient-to-br ${config.gradient} text-white shadow-sm hover:shadow-md transition-all flex items-center justify-between`}
                          >
                            <span className="text-sm font-medium">{p}</span>
                            <ChevronRight className="w-5 h-5 text-white/80 flex-shrink-0" />
                          </button>
                        ))}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <>
                  <button onClick={handleBackToPrompts} className="text-sm text-primary-600 hover:text-primary-700 mb-4">
                    ← Back to prompts
                  </button>
                  <div className="mb-4">
                    <p className="text-sm text-primary-600 font-medium">{selectedCategory}</p>
                    <p className="text-lg font-semibold text-gray-900 mt-1">{selectedPrompt}</p>
                  </div>
                  <div className="mb-4">
                    <p className="text-sm text-gray-600 mb-2">Pre-session mood (optional)</p>
                    <div className="flex flex-wrap gap-2">
                      {MOOD_OPTIONS.map(({ value, label, icon: Icon }) => (
                        <button
                          key={value}
                          onClick={() => setPreMood(preMood === value ? null : value)}
                          className={`px-3 sm:px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                            preMood === value ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Your reflection</label>
                    <textarea
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                      placeholder="Write freely here..."
                      className="w-full min-h-[180px] sm:min-h-[200px] p-4 rounded-xl border border-gray-200 bg-white text-gray-900 placeholder-gray-400 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 resize-y"
                      rows={6}
                    />
                    <p className="mt-2 flex items-center gap-2 text-xs text-gray-500">
                      <Lock className="w-3.5 h-3.5" />
                      Your private entries are encrypted and only visible to you.
                    </p>
                  </div>
                  {error && <p className="text-sm text-red-600 mb-4">{error}</p>}
                  <div className="flex gap-3">
                    <button
                      onClick={handleSave}
                      disabled={saving || !content.trim()}
                      className="px-6 py-3 bg-primary-600 text-white rounded-xl font-medium hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {saving ? 'Saving...' : 'Save Entry'}
                    </button>
                    <button onClick={closeNewEntry} className="px-6 py-3 border border-gray-200 rounded-xl font-medium text-gray-700 hover:bg-gray-50">
                      Cancel
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {showPostMoodModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50" onClick={() => !saving && setShowPostMoodModal(false)}>
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">How do you feel after journaling?</h3>
            <p className="text-sm text-gray-600 mb-4">This helps us understand your emotional patterns.</p>
            <div className="flex flex-wrap gap-2 mb-6">
              {MOOD_OPTIONS.map(({ value, label, icon: Icon }) => (
                <button
                  key={value}
                  onClick={() => setPendingPostMood(value)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                    pendingPostMood === value ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </button>
              ))}
            </div>
            <div className="flex gap-3">
              <button
                onClick={handleConfirmPostMood}
                disabled={saving}
                className="flex-1 py-3 bg-primary-600 text-white rounded-xl font-medium hover:bg-primary-700 disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Done'}
              </button>
              <button
                onClick={handleSkipPostMood}
                disabled={saving}
                className="px-4 py-3 border border-gray-200 rounded-xl font-medium text-gray-700 hover:bg-gray-50"
              >
                Skip
              </button>
            </div>
          </div>
        </div>
      )}

      {showInsightModal && reflectionInsight && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50" onClick={() => setShowInsightModal(false)}>
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-2 text-primary-600 mb-2">
              <Sparkles className="w-5 h-5" />
              <span className="font-semibold">Reflection Insight</span>
            </div>
            <p className="text-gray-700 mb-6">{reflectionInsight}</p>
            <button
              onClick={() => setShowInsightModal(false)}
              className="w-full py-3 bg-primary-600 text-white rounded-xl font-medium hover:bg-primary-700"
            >
              Continue
            </button>
          </div>
        </div>
      )}

      {/* View Journal Entry Modal */}
      {viewingEntry && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50 overflow-y-auto"
          onClick={() => setViewingEntry(null)}
        >
          <div
            className="bg-white rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-violet-50 to-fuchsia-50">
              <div>
                <p className="text-sm text-violet-600 font-medium">{viewingEntry.promptCategory}</p>
                <h3 className="text-lg font-semibold text-gray-900 mt-0.5">{viewingEntry.promptText}</h3>
                <p className="text-xs text-gray-500 mt-1">{formatDateFull(viewingEntry.createdAt)}</p>
              </div>
              <button
                onClick={() => setViewingEntry(null)}
                className="p-2 rounded-xl hover:bg-white/80 text-gray-600 transition-colors"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-6">
              <div className="prose prose-sm max-w-none">
                <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">{viewingEntry.content}</p>
              </div>
              {(viewingEntry.moodBefore != null || viewingEntry.moodAfter != null) && (
                <div className="mt-6 pt-4 border-t border-gray-100 flex gap-4">
                  {viewingEntry.moodBefore != null && (
                    <div>
                      <p className="text-xs text-gray-500">Mood before</p>
                      <p className="text-sm font-medium text-gray-900">{MOOD_OPTIONS.find((m) => m.value === viewingEntry.moodBefore)?.label ?? viewingEntry.moodBefore}/5</p>
                    </div>
                  )}
                  {viewingEntry.moodAfter != null && (
                    <div>
                      <p className="text-xs text-gray-500">Mood after</p>
                      <p className="text-sm font-medium text-gray-900">{MOOD_OPTIONS.find((m) => m.value === viewingEntry.moodAfter)?.label ?? viewingEntry.moodAfter}/5</p>
                    </div>
                  )}
                </div>
              )}
            </div>
            <div className="px-6 py-4 border-t border-gray-200 flex justify-end">
              <button
                onClick={() => setViewingEntry(null)}
                className="px-5 py-2.5 bg-primary-600 text-white rounded-xl font-medium hover:bg-primary-700 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
