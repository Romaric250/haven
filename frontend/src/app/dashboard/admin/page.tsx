'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Users,
  Smile,
  BookOpen,
  MessageSquare,
  MessageCircle,
  Gamepad2,
  Shield,
  ChevronRight,
  AlertTriangle,
} from 'lucide-react';
import { getStoredUser } from '@/lib/auth';
import { adminApi, userApi } from '@/lib/api';
import type { AdminOverview, AdminUser, AdminMoodEntry, AdminJournalEntry, AdminForumPost, AdminHavenPair } from '@/lib/api';

export default function AdminPage() {
  const router = useRouter();
  const [user, setUser] = useState<{ role?: string } | null>(null);
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [usersMeta, setUsersMeta] = useState({ page: 1, total: 0 });
  const [tab, setTab] = useState<'overview' | 'users' | 'moods' | 'journals' | 'posts' | 'haven'>('overview');
  const [moods, setMoods] = useState<AdminMoodEntry[]>([]);
  const [journals, setJournals] = useState<AdminJournalEntry[]>([]);
  const [posts, setPosts] = useState<AdminForumPost[]>([]);
  const [havenPairs, setHavenPairs] = useState<AdminHavenPair[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingRole, setUpdatingRole] = useState<string | null>(null);
  const [updatingRisk, setUpdatingRisk] = useState<string | null>(null);

  const ROLES = ['student', 'counsellor', 'admin'] as const;
  const RISK_LEVELS = ['low', 'medium', 'high', 'critical'] as const;

  const handleRoleChange = async (userId: string, newRole: string) => {
    setUpdatingRole(userId);
    setError(null);
    try {
      await adminApi.updateUserRole(userId, newRole);
      setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, role: newRole } : u)));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to update role');
    } finally {
      setUpdatingRole(null);
    }
  };

  const handleRiskChange = async (userId: string, newRisk: string) => {
    setUpdatingRisk(userId);
    setError(null);
    try {
      await adminApi.updateUserRisk(userId, newRisk);
      setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, riskLevel: newRisk } : u)));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to update risk level');
    } finally {
      setUpdatingRisk(null);
    }
  };

  useEffect(() => {
    const u = getStoredUser();
    if (!u) {
      router.replace('/login');
      return;
    }
    userApi.getMe().then((res) => {
      if (res.success && res.data) {
        if (res.data.role !== 'admin') {
          router.replace('/dashboard');
          return;
        }
        setUser(res.data);
      }
    }).catch(() => router.replace('/login'));
  }, [router]);

  useEffect(() => {
    if (!user || user.role !== 'admin') return;
    adminApi.getOverview().then((res) => {
      if (res.success && res.data) setOverview(res.data);
    }).catch((e) => setError(e instanceof Error ? e.message : 'Failed to load')).finally(() => setLoading(false));
  }, [user]);

  useEffect(() => {
    if (!user || user.role !== 'admin') return;
    if (tab === 'users') {
      adminApi.getUsers({ page: 1, limit: 50 }).then((res) => {
        if (res.success) {
          setUsers(res.data);
          setUsersMeta(res.meta);
        }
      }).catch(() => {});
    } else if (tab === 'moods') {
      adminApi.getMoodEntries({ page: 1, limit: 50 }).then((res) => {
        if (res.success) setMoods(res.data);
      }).catch(() => {});
    } else if (tab === 'journals') {
      adminApi.getJournalEntries({ page: 1, limit: 50 }).then((res) => {
        if (res.success) setJournals(res.data);
      }).catch(() => {});
    } else if (tab === 'posts') {
      adminApi.getForumPosts({ page: 1, limit: 50 }).then((res) => {
        if (res.success) setPosts(res.data);
      }).catch(() => {});
    } else if (tab === 'haven') {
      adminApi.getHavenPairs().then((res) => {
        if (res.success) setHavenPairs(res.data);
      }).catch(() => {});
    }
  }, [user, tab]);

  if (!user || user.role !== 'admin') {
    return (
      <div className="flex-1 flex items-center justify-center p-8">
        <span className="w-10 h-10 border-2 border-primary-500/30 border-t-primary-500 rounded-full animate-spin" />
      </div>
    );
  }

  const tabs = [
    { id: 'overview' as const, label: 'Overview', icon: Shield },
    { id: 'users' as const, label: 'Users', icon: Users },
    { id: 'moods' as const, label: 'Moods', icon: Smile },
    { id: 'journals' as const, label: 'Journals', icon: BookOpen },
    { id: 'posts' as const, label: 'Forum Posts', icon: MessageSquare },
    { id: 'haven' as const, label: 'Haven Pairs', icon: MessageCircle },
  ];

  return (
    <div className="flex-1 flex flex-col min-h-0 p-4 sm:p-6">
      <div className="max-w-7xl w-full mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-xl bg-primary-100 flex items-center justify-center">
            <Shield className="w-6 h-6 text-primary-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
            <p className="text-sm text-gray-600">Track and manage all platform data</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mb-6 border-b border-gray-200 pb-4">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                tab === id ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>

        {error && (
          <div className="mb-4 p-4 rounded-xl bg-red-50 border border-red-200 flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0" />
            <p className="text-red-800">{error}</p>
          </div>
        )}

        {tab === 'overview' && overview && (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
                <div className="flex items-center gap-3 mb-2">
                  <Users className="w-8 h-8 text-primary-600" />
                  <span className="text-2xl font-bold text-gray-900">{overview.totalUsers}</span>
                </div>
                <p className="text-sm text-gray-600">Total Users</p>
              </div>
              <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
                <div className="flex items-center gap-3 mb-2">
                  <Smile className="w-8 h-8 text-blue-600" />
                  <span className="text-2xl font-bold text-gray-900">{overview.totalMoodEntries}</span>
                </div>
                <p className="text-sm text-gray-600">Mood Entries</p>
              </div>
              <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
                <div className="flex items-center gap-3 mb-2">
                  <BookOpen className="w-8 h-8 text-purple-600" />
                  <span className="text-2xl font-bold text-gray-900">{overview.totalJournalEntries}</span>
                </div>
                <p className="text-sm text-gray-600">Journal Entries</p>
              </div>
              <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
                <div className="flex items-center gap-3 mb-2">
                  <MessageSquare className="w-8 h-8 text-green-600" />
                  <span className="text-2xl font-bold text-gray-900">{overview.totalForumPosts}</span>
                </div>
                <p className="text-sm text-gray-600">Forum Posts</p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
                <h3 className="font-semibold text-gray-900 mb-4">Risk Distribution</h3>
                <div className="space-y-2">
                  {overview.riskDistribution.map((r) => (
                    <div key={r.level} className="flex justify-between text-sm">
                      <span className="text-gray-600">{r.level}</span>
                      <span className="font-medium text-gray-900">{r.count}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
                <h3 className="font-semibold text-gray-900 mb-4">Platform Stats</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between"><span className="text-gray-600">Students</span><span className="font-medium">{overview.totalStudents}</span></div>
                  <div className="flex justify-between"><span className="text-gray-600">Haven Pairs</span><span className="font-medium">{overview.totalHavenPairs}</span></div>
                  <div className="flex justify-between"><span className="text-gray-600">Games</span><span className="font-medium">{overview.totalGames}</span></div>
                </div>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
                <h3 className="font-semibold text-gray-900 mb-4">Recent Mood Entries</h3>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {overview.recentMoods.length === 0 ? (
                    <p className="text-sm text-gray-500">No mood entries</p>
                  ) : (
                    overview.recentMoods.map((m) => (
                      <div key={m.id} className="py-2 border-b border-gray-50 text-sm">
                        <span className="font-medium">{m.user.firstName} {m.user.lastName}</span>
                        <span className="text-gray-600"> — {m.preSessionMood}/5</span>
                        <span className="text-gray-500 text-xs ml-2">{new Date(m.timestamp).toLocaleString()}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
              <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
                <h3 className="font-semibold text-gray-900 mb-4">Recent Journal Entries</h3>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {overview.recentJournals.length === 0 ? (
                    <p className="text-sm text-gray-500">No journal entries</p>
                  ) : (
                    overview.recentJournals.map((j) => (
                      <div key={j.id} className="py-2 border-b border-gray-50 text-sm">
                        <span className="font-medium">{j.user.firstName} {j.user.lastName}</span>
                        <span className="text-gray-600"> — {j.promptCategory}</span>
                        <span className="text-gray-500 text-xs ml-2">{new Date(j.createdAt).toLocaleString()}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === 'users' && (
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="text-left p-4 font-medium text-gray-900">Name</th>
                    <th className="text-left p-4 font-medium text-gray-900">Email</th>
                    <th className="text-left p-4 font-medium text-gray-900">Role</th>
                    <th className="text-left p-4 font-medium text-gray-900">Risk</th>
                    <th className="text-left p-4 font-medium text-gray-900">Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="p-4 font-medium text-gray-900">{u.firstName} {u.lastName}</td>
                      <td className="p-4 text-gray-600">{u.email}</td>
                      <td className="p-4">
                        <select
                          value={u.role}
                          onChange={(e) => handleRoleChange(u.id, e.target.value)}
                          disabled={updatingRole === u.id}
                          className="text-sm rounded-lg border border-gray-200 bg-white text-gray-900 px-2 py-1.5 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 disabled:opacity-50 [&>option]:bg-white [&>option]:text-gray-900"
                        >
                          {ROLES.map((r) => (
                            <option key={r} value={r}>{r}</option>
                          ))}
                        </select>
                        {updatingRole === u.id && <span className="ml-2 text-xs text-gray-500">Saving...</span>}
                      </td>
                      <td className="p-4">
                        <select
                          value={u.riskLevel || 'low'}
                          onChange={(e) => handleRiskChange(u.id, e.target.value)}
                          disabled={updatingRisk === u.id}
                          className="text-sm rounded-lg border border-gray-200 bg-white text-gray-900 px-2 py-1.5 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 disabled:opacity-50 [&>option]:bg-white [&>option]:text-gray-900"
                        >
                          {RISK_LEVELS.map((r) => (
                            <option key={r} value={r}>{r}</option>
                          ))}
                        </select>
                        {updatingRisk === u.id && <span className="ml-2 text-xs text-gray-500">Saving...</span>}
                      </td>
                      <td className="p-4 text-gray-500">{new Date(u.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="p-4 border-t border-gray-200 text-sm text-gray-500">
              Showing {users.length} of {usersMeta.total} users
            </div>
          </div>
        )}

        {tab === 'moods' && (
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="text-left p-4 font-medium text-gray-900">User</th>
                    <th className="text-left p-4 font-medium text-gray-900">Mood</th>
                    <th className="text-left p-4 font-medium text-gray-900">Type</th>
                    <th className="text-left p-4 font-medium text-gray-900">Time</th>
                  </tr>
                </thead>
                <tbody>
                  {moods.map((m) => (
                    <tr key={m.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="p-4 font-medium text-gray-900">{m.user.firstName} {m.user.lastName}</td>
                      <td className="p-4">{m.preSessionMood}/5</td>
                      <td className="p-4 text-gray-600">{m.sessionType}</td>
                      <td className="p-4 text-gray-500">{new Date(m.timestamp).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'journals' && (
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="text-left p-4 font-medium text-gray-900">User</th>
                    <th className="text-left p-4 font-medium text-gray-900">Category</th>
                    <th className="text-left p-4 font-medium text-gray-900">Prompt</th>
                    <th className="text-left p-4 font-medium text-gray-900">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {journals.map((j) => (
                    <tr key={j.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="p-4 font-medium text-gray-900">{j.user.firstName} {j.user.lastName}</td>
                      <td className="p-4 text-gray-600">{j.promptCategory}</td>
                      <td className="p-4 text-gray-600 max-w-xs truncate">{j.promptText}</td>
                      <td className="p-4 text-gray-500">{new Date(j.createdAt).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'posts' && (
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="text-left p-4 font-medium text-gray-900">Author</th>
                    <th className="text-left p-4 font-medium text-gray-900">Title</th>
                    <th className="text-left p-4 font-medium text-gray-900">Category</th>
                    <th className="text-left p-4 font-medium text-gray-900">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {posts.map((p) => (
                    <tr key={p.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="p-4 font-medium text-gray-900">{p.user.firstName} {p.user.lastName}</td>
                      <td className="p-4 text-gray-600 max-w-xs truncate">{p.title || 'Untitled'}</td>
                      <td className="p-4 text-gray-600">{p.category}</td>
                      <td className="p-4 text-gray-500">{new Date(p.createdAt).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'haven' && (
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="text-left p-4 font-medium text-gray-900">User 1</th>
                    <th className="text-left p-4 font-medium text-gray-900">User 2</th>
                    <th className="text-left p-4 font-medium text-gray-900">Status</th>
                    <th className="text-left p-4 font-medium text-gray-900">Started</th>
                    <th className="text-left p-4 font-medium text-gray-900">Last Message</th>
                  </tr>
                </thead>
                <tbody>
                  {havenPairs.map((p) => (
                    <tr key={p.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="p-4 font-medium text-gray-900">{p.anonymousId1}</td>
                      <td className="p-4 font-medium text-gray-900">{p.anonymousId2}</td>
                      <td className="p-4"><span className={`px-2 py-0.5 rounded ${p.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>{p.status}</span></td>
                      <td className="p-4 text-gray-500">{new Date(p.startedAt).toLocaleString()}</td>
                      <td className="p-4 text-gray-500">{p.lastMessageAt ? new Date(p.lastMessageAt).toLocaleString() : '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {havenPairs.length === 0 && (
              <div className="p-8 text-center text-gray-500">No Haven pairs yet</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
