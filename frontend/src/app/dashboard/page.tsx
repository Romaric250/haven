'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  Smile,
  BookOpen,
  MessageCircle,
  Gamepad2,
  ChevronRight,
  Users2,
  Lightbulb,
  Trophy,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';
import { getStoredUser } from '@/lib/auth';
import { userApi, moodApi, journalApi, forumApi, havenApi, type Recommendation } from '@/lib/api';
import type { ForumPost } from '@/lib/api';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function formatChartDate(dateStr: string) {
  const d = new Date(dateStr);
  return DAYS[d.getDay()];
}

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<{ firstName?: string; hasCompletedOnboarding?: boolean; role?: string; progressTokens?: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const [trends, setTrends] = useState<{ date: string; average: number; count: number }[]>([]);
  const [insights, setInsights] = useState<{ weeklyAverage: number; entryCount: number; bySessionType: Record<string, number> } | null>(null);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [journalCount, setJournalCount] = useState(0);
  const [period, setPeriod] = useState<'weekly' | 'monthly'>('weekly');
  const [latestPost, setLatestPost] = useState<ForumPost | null>(null);
  const [latestHavenPair, setLatestHavenPair] = useState<{ pairId: string; palAnonymousId: string; lastMessageAt: string | null } | null>(null);

  useEffect(() => {
    const u = getStoredUser() as { firstName?: string; hasCompletedOnboarding?: boolean; role?: string } | null;
    if (!u) {
      router.replace('/login');
      return;
    }
    const checkOnboarding = async () => {
      try {
        const res = await userApi.getMe();
        if (res.success && res.data) {
          if (!res.data.hasCompletedOnboarding && res.data.role !== 'admin') {
            router.replace('/onboarding');
            return;
          }
          setUser(res.data);
        }
      } catch {
        router.replace('/login');
      } finally {
        setLoading(false);
      }
    };
    setUser(u);
    checkOnboarding();
  }, [router]);

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      try {
        const [trendsRes, insightsRes, journalRes, recRes, postsRes, pairsRes] = await Promise.all([
          moodApi.getTrends(period),
          moodApi.getInsights(),
          journalApi.getEntries({ limit: 1 }),
          moodApi.getRecommendations(3),
          forumApi.getPosts({ limit: 1, sort: 'latest' }),
          havenApi.getPairs(),
        ]);
        if (trendsRes.success && trendsRes.data) setTrends(trendsRes.data);
        if (insightsRes.success && insightsRes.data) setInsights(insightsRes.data);
        if (journalRes.success && journalRes.meta) setJournalCount(journalRes.meta.total);
        if (recRes.success && recRes.data) setRecommendations(recRes.data);
        if (postsRes.success && postsRes.data?.[0]) setLatestPost(postsRes.data[0]);
        if (pairsRes.success && pairsRes.data?.length) {
          const sorted = [...pairsRes.data].sort((a, b) =>
            (b.lastMessageAt || '').localeCompare(a.lastMessageAt || '')
          );
          setLatestHavenPair({
            pairId: sorted[0].pairId,
            palAnonymousId: sorted[0].palAnonymousId,
            lastMessageAt: sorted[0].lastMessageAt,
          });
        }
      } catch {
        // Silently fail
      }
    };
    load();
  }, [user, period]);

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-[#ebe8f2] flex items-center justify-center">
        <span className="w-8 h-8 border-2 border-primary-500/30 border-t-primary-500 rounded-full animate-spin" />
      </div>
    );
  }

  const firstName = user.firstName || 'there';

  const quickLinks = [
    { href: '/dashboard/community', icon: Users2, label: 'Community', desc: 'Share and connect anonymously' },
    { href: '/dashboard/mood', icon: Smile, label: 'Mood Check-in', desc: "Track how you're feeling today" },
    { href: '/dashboard/journal', icon: BookOpen, label: 'Journal', desc: "Record your thoughts safely" },
    { href: '/dashboard/haven', icon: MessageCircle, label: 'Haven Pal', desc: 'Connect with a peer supporter' },
    { href: '/dashboard/games', icon: Gamepad2, label: 'Calming Games', desc: 'Relax with mini-games' },
  ];

  const chartData = trends
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((t) => ({
      ...t,
      day: formatChartDate(t.date),
      mood: Math.round(t.average * 10) / 10,
    }));

  const avgMood = insights?.weeklyAverage ?? 0;
  const moodCount = insights?.entryCount ?? 0;
  const lastWeekAvg = chartData.length >= 2
    ? chartData.slice(-7, -1).reduce((s, d) => s + d.mood, 0) / Math.max(1, chartData.slice(-7, -1).length)
    : 0;
  const vsLastWeek = lastWeekAvg > 0 ? ((avgMood - lastWeekAvg) / lastWeekAvg) * 100 : 0;

  const quickInsights: string[] = [];
  if (insights?.bySessionType?.journal != null && insights.bySessionType.journal > 3.5) {
    quickInsights.push('High impact: You feel best after journaling. Your mood scores increase on average.');
  }
  if (moodCount >= 5 && avgMood < 3) {
    quickInsights.push('Consider a calming game session in the evening to help wind down.');
  }
  if (journalCount > 0) {
    quickInsights.push('Community interactions often correlate with higher calmness the following morning.');
  }
  if (quickInsights.length === 0) {
    quickInsights.push('Log your mood regularly to unlock personalized insights.');
  }

  return (
    <div className="min-h-screen bg-[#ebe8f2]">
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 mb-1">Welcome back, {firstName}!</h1>
            <p className="text-gray-600">Your wellness dashboard. How can we support you today?</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/dashboard/games"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium border border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100 transition-colors"
            >
              <Trophy className="w-5 h-5" />
              <span>{user.progressTokens ?? 0} tokens</span>
            </Link>
            <Link
              href="/dashboard/mood"
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-primary-600 text-white rounded-xl font-medium hover:bg-primary-700 transition-colors"
            >
              <Smile className="w-5 h-5" />
              Log New Mood
            </Link>
          </div>
        </div>

        {/* Graphs first */}
        <div className="grid gap-6 lg:grid-cols-3 mb-8">
          <div className="lg:col-span-2">
            <div className="rounded-2xl border border-violet-200/80 bg-gradient-to-br from-white via-violet-50/30 to-fuchsia-50/40 shadow-lg shadow-violet-500/10 p-6 overflow-hidden">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
                <div>
                  <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                    <span className="w-1.5 h-6 rounded-full bg-gradient-to-b from-violet-500 to-fuchsia-500" />
                    Mood Trends
                  </h2>
                  <p className="text-sm text-gray-600">Your emotional journey over time</p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setPeriod('weekly')}
                    className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                      period === 'weekly'
                        ? 'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-md shadow-violet-500/30'
                        : 'bg-white/80 text-gray-600 hover:bg-violet-100/80 border border-gray-200'
                    }`}
                  >
                    Week
                  </button>
                  <button
                    onClick={() => setPeriod('monthly')}
                    className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                      period === 'monthly'
                        ? 'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-md shadow-violet-500/30'
                        : 'bg-white/80 text-gray-600 hover:bg-violet-100/80 border border-gray-200'
                    }`}
                  >
                    Month
                  </button>
                </div>
              </div>
              <div className="h-72 -mx-2">
                {chartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                      <defs>
                        <linearGradient id="moodGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.6} />
                          <stop offset="50%" stopColor="#a855f7" stopOpacity={0.25} />
                          <stop offset="100%" stopColor="#d946ef" stopOpacity={0.05} />
                        </linearGradient>
                        <linearGradient id="moodStroke" x1="0" y1="0" x2="1" y2="0">
                          <stop offset="0%" stopColor="#7c3aed" />
                          <stop offset="100%" stopColor="#d946ef" />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e9d5ff" strokeOpacity={0.6} vertical={false} />
                      <XAxis
                        dataKey="day"
                        tick={{ fontSize: 12, fill: '#6b7280', fontWeight: 500 }}
                        axisLine={{ stroke: '#e5e7eb' }}
                        tickLine={false}
                      />
                      <YAxis
                        domain={[1, 5]}
                        tick={{ fontSize: 12, fill: '#6b7280', fontWeight: 500 }}
                        axisLine={false}
                        tickLine={false}
                        tickFormatter={(v) => `${v}`}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'rgba(255,255,255,0.95)',
                          backdropFilter: 'blur(12px)',
                          border: '1px solid rgba(139,92,246,0.2)',
                          borderRadius: '12px',
                          boxShadow: '0 10px 40px -10px rgba(124,58,237,0.25)',
                          padding: '12px 16px',
                        }}
                        labelStyle={{ color: '#374151', fontWeight: 600, marginBottom: 4 }}
                        formatter={(value: number | undefined) => [`${value ?? 0}/5`, 'Mood']}
                        labelFormatter={(label) => `Day: ${label}`}
                        cursor={{ stroke: '#a78bfa', strokeWidth: 1, strokeDasharray: '4 4' }}
                      />
                      {avgMood > 0 && (
                        <ReferenceLine
                          y={avgMood}
                          stroke="#a78bfa"
                          strokeDasharray="6 4"
                          strokeOpacity={0.7}
                        />
                      )}
                      <Area
                        type="monotone"
                        dataKey="mood"
                        stroke="url(#moodStroke)"
                        strokeWidth={3}
                        fill="url(#moodGradient)"
                        dot={{ fill: '#8b5cf6', stroke: '#fff', strokeWidth: 2, r: 4 }}
                        activeDot={{ fill: '#7c3aed', stroke: '#fff', strokeWidth: 3, r: 6 }}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-gray-500 text-sm rounded-xl bg-gradient-to-br from-violet-50/50 to-fuchsia-50/30 border border-dashed border-violet-200">
                    Log your mood to see trends
                  </div>
                )}
              </div>
              <div className="flex flex-wrap gap-4 mt-5 pt-5 border-t border-violet-200/60">
                <div className="flex items-center gap-3 px-4 py-2 rounded-xl bg-white/70 border border-violet-100">
                  <span className="text-2xl font-bold bg-gradient-to-r from-violet-600 to-fuchsia-600 bg-clip-text text-transparent">
                    {avgMood > 0 ? avgMood.toFixed(1) : '—'}
                  </span>
                  <span className="text-xs font-medium text-gray-600">Avg Mood</span>
                </div>
                <div className="flex items-center gap-3 px-4 py-2 rounded-xl bg-sky-50/80 border border-sky-100">
                  <span className="text-2xl font-bold text-sky-600">{moodCount}</span>
                  <span className="text-xs font-medium text-gray-600">Entries (7d)</span>
                </div>
                <div className="flex items-center gap-3 px-4 py-2 rounded-xl bg-amber-50/80 border border-amber-100">
                  <span className="text-2xl font-bold text-amber-600">{journalCount}</span>
                  <span className="text-xs font-medium text-gray-600">Journal</span>
                </div>
                <div className="flex items-center gap-3 px-4 py-2 rounded-xl bg-emerald-50/80 border border-emerald-100">
                  <span className={`text-2xl font-bold ${vsLastWeek >= 0 ? 'text-emerald-600' : 'text-gray-500'}`}>
                    {vsLastWeek !== 0 ? `${vsLastWeek > 0 ? '+' : ''}${vsLastWeek.toFixed(0)}%` : '—'}
                  </span>
                  <span className="text-xs font-medium text-gray-600">vs last week</span>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-xl border border-amber-200 bg-gradient-to-br from-amber-50/90 to-orange-50/60 shadow-sm p-6">
              <div className="flex items-center gap-2 mb-4">
                <Lightbulb className="w-5 h-5 text-amber-600" />
                <h2 className="font-semibold text-gray-900">Quick Insights</h2>
              </div>
              <ul className="space-y-2">
                {quickInsights.slice(0, 3).map((insight, i) => (
                  <li key={i} className="text-sm text-gray-600 flex items-start gap-2">
                    <span className="text-amber-500 mt-0.5">•</span>
                    {insight}
                  </li>
                ))}
              </ul>
            </div>

            {recommendations.length > 0 && (
              <div className="rounded-xl border border-indigo-200 bg-gradient-to-br from-indigo-50/90 to-blue-50/60 shadow-sm p-6">
                <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <span className="w-1 h-5 rounded-full bg-indigo-500" />
                  Suggested for you
                </h2>
                <div className="space-y-3">
                  {recommendations.slice(0, 2).map((rec) => (
                    <Link
                      key={rec.id}
                      href={rec.href}
                      className="block p-4 rounded-xl border border-indigo-100 bg-white/60 hover:bg-white hover:border-indigo-200 transition-all"
                    >
                      <p className="font-medium text-gray-900">{rec.title}</p>
                      <p className="text-sm text-gray-600 truncate">{rec.description}</p>
                      <span className="text-indigo-600 text-sm font-medium mt-1 inline-flex items-center gap-1">
                        {rec.action}
                        <ChevronRight className="w-4 h-4" />
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Quick links */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8">
          {quickLinks.map(({ href, icon: Icon, label, desc }) => (
            <Link
              key={href}
              href={href}
              className="rounded-xl border border-primary-200/80 bg-gradient-to-br from-white to-primary-50/40 flex items-center gap-4 p-5 hover:border-primary-300 hover:shadow-lg hover:shadow-primary-500/10 transition-all group"
            >
              <div className="w-12 h-12 rounded-xl bg-primary-100 flex items-center justify-center flex-shrink-0">
                <Icon className="w-6 h-6 text-primary-600" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-gray-900">{label}</p>
                <p className="text-sm text-gray-600 truncate">{desc}</p>
              </div>
              <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-primary-500 flex-shrink-0" />
            </Link>
          ))}
        </div>

        {/* Latest post & latest Haven chat */}
        <div className="grid gap-6 sm:grid-cols-2 mb-8">
          <div className="rounded-xl border border-emerald-200 bg-gradient-to-br from-emerald-50/90 to-teal-50/70 shadow-sm p-6">
            <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <span className="w-1 h-5 rounded-full bg-emerald-500" />
              Latest Community Post
            </h2>
            {latestPost ? (
              <Link href={`/dashboard/community/${latestPost.id}`} className="block group">
                <p className="font-medium text-gray-900 group-hover:text-emerald-700 truncate">{latestPost.title || 'Untitled'}</p>
                <p className="text-sm text-gray-600 mt-1 line-clamp-2">{latestPost.content}</p>
                <span className="text-emerald-600 text-sm font-medium mt-2 inline-flex items-center gap-1 group-hover:text-emerald-700">
                  View post
                  <ChevronRight className="w-4 h-4" />
                </span>
              </Link>
            ) : (
              <p className="text-sm text-gray-600">No posts yet. Share something in the Community.</p>
            )}
          </div>
          <div className="rounded-xl border border-violet-200 bg-gradient-to-br from-violet-50/90 to-purple-50/70 shadow-sm p-6">
            <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <span className="w-1 h-5 rounded-full bg-violet-500" />
              Latest Haven Pal Chat
            </h2>
            {latestHavenPair ? (
              <Link href="/dashboard/haven" className="block group">
                <p className="font-medium text-gray-900 group-hover:text-violet-700">Chat with {latestHavenPair.palAnonymousId}</p>
                <p className="text-sm text-gray-600 mt-1">
                  {latestHavenPair.lastMessageAt
                    ? `Last message ${new Date(latestHavenPair.lastMessageAt).toLocaleDateString()}`
                    : 'Start the conversation'}
                </p>
                <span className="text-violet-600 text-sm font-medium mt-2 inline-flex items-center gap-1 group-hover:text-violet-700">
                  Open chat
                  <ChevronRight className="w-4 h-4" />
                </span>
              </Link>
            ) : (
              <p className="text-sm text-gray-600">No Haven Pal chats yet. Connect with a peer in Haven.</p>
            )}
          </div>
        </div>

        <div className="p-6 rounded-xl border border-slate-200 bg-gradient-to-br from-slate-50 to-gray-50 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900 mb-2">Your wellness journey</h2>
          <p className="text-gray-600">
            Start with a quick mood check-in to personalize your experience. Your data is private and secure.
          </p>
        </div>
      </main>
    </div>
  );
}
