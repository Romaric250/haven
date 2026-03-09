import { clearAuth } from './auth';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
const API_PREFIX = '/api/v1';

export interface ApiError {
  success: false;
  message: string;
  error?: { code?: string; details?: unknown };
}

async function refreshAccessToken(): Promise<string | null> {
  const refreshToken = typeof window !== 'undefined' ? localStorage.getItem('refreshToken') : null;
  if (!refreshToken) return null;
  try {
    const res = await fetch(`${API_URL}${API_PREFIX}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.success) return null;
    const { accessToken, refreshToken: newRefresh } = data.data || {};
    if (accessToken && typeof window !== 'undefined') {
      localStorage.setItem('accessToken', accessToken);
      if (newRefresh) localStorage.setItem('refreshToken', newRefresh);
      return accessToken;
    }
    return null;
  } catch {
    return null;
  }
}

export async function api<T>(
  endpoint: string,
  options: RequestInit = {},
  isRetry = false
): Promise<T> {
  const url = `${API_URL}${API_PREFIX}${endpoint}`;
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('accessToken');
    if (token) {
      (headers as Record<string, string>)['Authorization'] = `Bearer ${token}`;
    }
  }

  const res = await fetch(url, { ...options, headers });
  const data = await res.json().catch(() => ({}));

  if (res.status === 401 && !isRetry && typeof window !== 'undefined') {
    const newToken = await refreshAccessToken();
    if (newToken) {
      (headers as Record<string, string>)['Authorization'] = `Bearer ${newToken}`;
      const retryRes = await fetch(url, { ...options, headers });
      const retryData = await retryRes.json().catch(() => ({}));
      if (!retryRes.ok) {
        const err = retryData as ApiError;
        const error = new Error(err.message || `Request failed: ${retryRes.status}`) as Error & { code?: string; details?: unknown };
        error.code = err.error?.code;
        error.details = err.error?.details;
        throw error;
      }
      return retryData as T;
    }
    clearAuth();
  }

  if (!res.ok) {
    const err = data as ApiError;
    const error = new Error(err.message || `Request failed: ${res.status}`) as Error & { code?: string; details?: unknown };
    error.code = err.error?.code;
    error.details = err.error?.details;
    throw error;
  }

  return data as T;
}

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  isEmailVerified: boolean;
  hasCompletedOnboarding?: boolean;
  themePreference?: string;
}

export const authApi = {
  register: (body: {
    email: string;
    firstName: string;
    lastName: string;
    password: string;
    university: string;
    yearOfStudy?: number;
    studentId?: string;
  }) =>
    api<{
      success: true;
      data: { user: { id: string; email: string; firstName: string; lastName: string; role: string; isEmailVerified: boolean }; expiresAt: string };
    }>('/auth/register', { method: 'POST', body: JSON.stringify(body) }),

  login: (body: { email: string; password: string }) =>
    api<{
      success: true;
      data: { user: User; accessToken: string; refreshToken: string; expiresIn: string };
    }>('/auth/login', { method: 'POST', body: JSON.stringify(body) }),

  forgotPassword: (body: { email: string }) =>
    api<{ success: true; message: string }>('/auth/forgot-password', { method: 'POST', body: JSON.stringify(body) }),

  resetPassword: (token: string, body: { password: string }) =>
    api<{ success: true; message: string }>(`/auth/reset-password/${token}`, { method: 'POST', body: JSON.stringify(body) }),

  verifyEmail: (body: { email: string; code: string }) =>
    api<{
      success: true;
      data: { user: User; accessToken: string; refreshToken: string; expiresIn: string };
    }>('/auth/verify-email', { method: 'POST', body: JSON.stringify(body) }),

  resendVerification: (body: { email: string }) =>
    api<{ success: true; message: string; data?: { expiresAt: string } }>('/auth/resend-verification', { method: 'POST', body: JSON.stringify(body) }),
};

export const userApi = {
  getMe: () => api<{ success: true; data: User }>('/users/me'),
  completeOnboarding: (body?: { themePreference?: 'classic' | 'ocean' | 'sunset' }) =>
    api<{ success: true; data: User }>('/users/me/complete-onboarding', { method: 'POST', body: JSON.stringify(body ?? {}) }),
  updateHavenOpt: (hasOptedInHaven: boolean) =>
    api<{ success: true; data: { hasOptedInHaven: boolean } }>('/users/me/haven-opt', {
      method: 'PATCH',
      body: JSON.stringify({ hasOptedInHaven }),
    }),
};

export interface ForumPost {
  id: string;
  anonymousId: string;
  title: string;
  content: string;
  category: string;
  tags: string[];
  mediaUrls?: string[];
  upvotes: number;
  downvotes: number;
  commentCount: number;
  isPinned?: boolean;
  isLocked?: boolean;
  userVoted?: 'up' | 'down';
  createdAt: string;
  updatedAt: string;
  comments?: ForumComment[];
}

export interface ForumComment {
  id: string;
  anonymousId: string;
  content: string;
  upvotes: number;
  downvotes: number;
  createdAt: string;
  parentCommentId?: string;
}

export interface Category {
  id: string;
  label: string;
}

export const forumApi = {
  getCategories: () => api<{ success: true; data: Category[] }>('/forum/categories'),
  getPosts: (params?: { page?: number; limit?: number; category?: string; sort?: 'latest' | 'trending' }) => {
    const sp = new URLSearchParams();
    if (params?.page) sp.set('page', String(params.page));
    if (params?.limit) sp.set('limit', String(params.limit));
    if (params?.category) sp.set('category', params.category);
    if (params?.sort) sp.set('sort', params.sort);
    return api<{ success: true; data: ForumPost[]; meta: { page: number; limit: number; total: number } }>(`/forum/posts?${sp}`);
  },
  getPost: (id: string) => api<{ success: true; data: ForumPost }>(`/forum/posts/${id}`),
  createPost: (body: { title?: string; content: string; category: string; tags?: string[]; mediaUrls?: string[] }) =>
    api<{ success: true; data: ForumPost }>('/forum/posts', { method: 'POST', body: JSON.stringify(body) }),
  updatePost: (id: string, body: { title?: string; content?: string; tags?: string[] }) =>
    api<{ success: true; data: ForumPost }>(`/forum/posts/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deletePost: (id: string) => api<{ success: true; message: string }>(`/forum/posts/${id}`, { method: 'DELETE' }),
  votePost: (id: string, vote: 'up' | 'down') =>
    api<{ success: true; data: { upvotes: number; downvotes: number; userVoted?: 'up' | 'down' } }>(`/forum/posts/${id}/vote`, { method: 'POST', body: JSON.stringify({ vote }) }),
  getComments: (postId: string) => api<{ success: true; data: ForumComment[] }>(`/forum/posts/${postId}/comments`),
  addComment: (postId: string, body: { content: string; parentCommentId?: string }) =>
    api<{ success: true; data: ForumComment }>(`/forum/posts/${postId}/comments`, { method: 'POST', body: JSON.stringify(body) }),
  updateComment: (id: string, body: { content: string }) =>
    api<{ success: true; data: ForumComment }>(`/forum/comments/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteComment: (id: string) => api<{ success: true; message: string }>(`/forum/comments/${id}`, { method: 'DELETE' }),
  voteComment: (commentId: string, vote: 'up' | 'down') =>
    api<{ success: true; data: { upvotes: number; downvotes: number } }>(`/forum/comments/${commentId}/vote`, { method: 'POST', body: JSON.stringify({ vote }) }),
};

export interface HavenPair {
  pairId: string;
  myAnonymousId: string;
  palAnonymousId: string;
  startedAt?: string;
}

export interface HavenMessage {
  id: string;
  pairId: string;
  senderId: string;
  content: string;
  mediaUrls: string[];
  isRead: boolean;
  readAt: string | null;
  createdAt: string;
}

export const havenApi = {
  getStatus: () =>
    api<{ success: true; data: { hasOptedIn: boolean; hasActivePair: boolean } }>('/haven/status'),
  getOnline: () =>
    api<{ success: true; data: { online: { userId: string; anonymousId: string }[]; hasActivePair: boolean } }>('/haven/online'),
  getPairs: () =>
    api<{ success: true; data: { pairId: string; myAnonymousId: string; palAnonymousId: string; lastMessageAt: string | null; messageCount: number; isActive: boolean }[] }>('/haven/pairs'),
  reactivatePair: (pairId: string) =>
    api<{ success: true; data: HavenPair }>('/haven/pairs/' + pairId + '/reactivate', { method: 'POST' }),
  getMessagesByPairId: (pairId: string) =>
    api<{ success: true; data: HavenMessage[] }>('/haven/pairs/' + pairId + '/messages'),
  getCurrent: () =>
    api<{ success: true; data: HavenPair | null }>('/haven/current'),
  requestPal: (partnerId?: string) =>
    api<{ success: true; data: HavenPair & { id: string } }>('/haven/request', {
      method: 'POST',
      body: JSON.stringify(partnerId ? { partnerId } : {}),
    }),
  getMessages: () =>
    api<{ success: true; data: HavenMessage[] }>('/haven/messages'),
  sendMessage: (content: string, mediaUrls?: string[]) =>
    api<{ success: true; data: HavenMessage }>('/haven/messages', {
      method: 'POST',
      body: JSON.stringify({ content, mediaUrls: mediaUrls ?? [] }),
    }),
  markRead: (messageId: string) =>
    api<{ success: true; data: HavenMessage }>(`/haven/messages/${messageId}/read`, { method: 'PUT' }),
  markAllRead: () =>
    api<{ success: true; message: string }>('/haven/messages/read-all', { method: 'POST' }),
  endPair: () =>
    api<{ success: true; message: string }>('/haven/end', { method: 'POST' }),
  reportPal: () =>
    api<{ success: true; message: string }>('/haven/report', { method: 'POST' }),
  ping: () =>
    api<{ success: true }>('/haven/ping', { method: 'POST' }),
};

export interface Game {
  id: string;
  title: string;
  description: string;
  gameType: string;
  thumbnailUrl: string;
  playUrl: string;
  duration: number;
  tokenReward: number;
  moodImpact: string;
  difficulty: string;
  tags: string[];
}

export interface GameProgress {
  id: string;
  gameId: string;
  game?: { title: string; gameType: string };
  timesPlayed: number;
  lastPlayed?: string;
  totalTimeSpent: number;
  tokensEarned: number;
}

export const gameApi = {
  getGames: (params?: { gameType?: string; difficulty?: string }) => {
    const sp = new URLSearchParams();
    if (params?.gameType) sp.set('gameType', params.gameType);
    if (params?.difficulty) sp.set('difficulty', params.difficulty);
    const q = sp.toString();
    return api<{ success: true; data: Game[] }>(`/games${q ? `?${q}` : ''}`);
  },
  getGame: (id: string) => api<{ success: true; data: Game }>(`/games/${id}`),
  getRecommended: (mood?: number) =>
    api<{ success: true; data: Game[] }>(`/games/recommended${mood != null ? `?mood=${mood}` : ''}`),
  getLeaderboard: () =>
    api<{ success: true; data: { rank: number; tokens: number; anonymousId: string }[] }>('/games/leaderboard'),
  recordPlay: (gameId: string, body?: { moodBefore?: number; moodAfter?: number; timeSpent?: number }) =>
    api<{ success: true; data: GameProgress }>(`/games/${gameId}/play`, {
      method: 'POST',
      body: JSON.stringify(body ?? {}),
    }),
  getProgress: () => api<{ success: true; data: GameProgress[] }>('/games/progress'),
};

export interface JournalEntry {
  id: string;
  promptCategory: string;
  promptText: string;
  content: string;
  isPrivate: boolean;
  moodBefore?: number;
  moodAfter?: number;
  tags: string[];
  isFavorite: boolean;
  createdAt: string;
  updatedAt: string;
}

export const journalApi = {
  getPrompts: () =>
    api<{ success: true; data: Record<string, string[]> }>('/journals/prompts'),
  getEntries: (params?: { page?: number; limit?: number; category?: string }) => {
    const sp = new URLSearchParams();
    if (params?.page) sp.set('page', String(params.page));
    if (params?.limit) sp.set('limit', String(params.limit));
    if (params?.category) sp.set('category', params.category);
    return api<{ success: true; data: JournalEntry[]; meta: { page: number; limit: number; total: number } }>(`/journals?${sp}`);
  },
  getEntry: (id: string) =>
    api<{ success: true; data: JournalEntry }>(`/journals/${id}`),
  create: (body: {
    promptCategory: string;
    promptText: string;
    content: string;
    isPrivate?: boolean;
    moodBefore?: number;
    moodAfter?: number;
    tags?: string[];
  }) =>
    api<{ success: true; data: JournalEntry; reflectionInsight?: string }>('/journals', {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  update: (id: string, body: Partial<{ content: string; isPrivate: boolean; moodBefore: number; moodAfter: number; tags: string[]; isFavorite: boolean }>) =>
    api<{ success: true; data: JournalEntry }>(`/journals/${id}`, {
      method: 'PUT',
      body: JSON.stringify(body),
    }),
  delete: (id: string) =>
    api<{ success: true; message: string }>(`/journals/${id}`, { method: 'DELETE' }),
  toggleFavorite: (id: string) =>
    api<{ success: true; data: { isFavorite: boolean } }>(`/journals/${id}/favorite`, { method: 'POST' }),
};

export interface MoodEntry {
  id: string;
  preSessionMood: number;
  postSessionMood?: number;
  sessionType: string;
  sessionId?: string;
  notes?: string;
  timestamp: string;
  dayOfWeek: number;
  timeOfDay: string;
  createdAt: string;
  updatedAt: string;
}

export interface MoodTrend {
  date: string;
  average: number;
  count: number;
}

export interface MoodInsight {
  weeklyAverage: number;
  entryCount: number;
  bySessionType: Record<string, number>;
}

export interface Recommendation {
  id: string;
  title: string;
  description: string;
  action: string;
  href: string;
  icon: string;
}

export const moodApi = {
  create: (body: { preSessionMood: number; sessionType: string; sessionId?: string; notes?: string }) =>
    api<{ success: true; data: MoodEntry }>('/moods', {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  updatePostMood: (id: string, postSessionMood: number) =>
    api<{ success: true; data: MoodEntry }>(`/moods/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ postSessionMood }),
    }),
  getEntries: (params?: { page?: number; limit?: number; sessionType?: string }) => {
    const sp = new URLSearchParams();
    if (params?.page) sp.set('page', String(params.page));
    if (params?.limit) sp.set('limit', String(params.limit));
    if (params?.sessionType) sp.set('sessionType', params.sessionType);
    return api<{ success: true; data: MoodEntry[]; meta: { page: number; limit: number; total: number } }>(`/moods?${sp}`);
  },
  getTrends: (period?: 'weekly' | 'monthly') =>
    api<{ success: true; data: MoodTrend[] }>(`/moods/trends?period=${period || 'weekly'}`),
  getInsights: () =>
    api<{ success: true; data: MoodInsight }>('/moods/insights'),
  getRecommendations: (preSessionMood?: number, notes?: string) => {
    const sp = new URLSearchParams();
    if (preSessionMood != null) sp.set('preSessionMood', String(preSessionMood));
    if (notes) sp.set('notes', notes);
    return api<{ success: true; data: Recommendation[] }>(`/moods/recommendations?${sp}`);
  },
};

export const adminApi = {
  getOverview: () =>
    api<{ success: true; data: AdminOverview }>('/admin/overview'),
  getAnalytics: () =>
    api<{ success: true; data: AdminAnalytics }>('/admin/analytics'),
  getUsers: (params?: { page?: number; limit?: number; role?: string; riskLevel?: string }) => {
    const sp = new URLSearchParams();
    if (params?.page) sp.set('page', String(params.page));
    if (params?.limit) sp.set('limit', String(params.limit));
    if (params?.role) sp.set('role', params.role);
    if (params?.riskLevel) sp.set('riskLevel', params.riskLevel);
    return api<{ success: true; data: AdminUser[]; meta: { page: number; limit: number; total: number } }>(`/admin/users?${sp}`);
  },
  updateUserRole: (id: string, role: string) =>
    api<{ success: true; data: AdminUser }>(`/admin/users/${id}/role`, { method: 'PATCH', body: JSON.stringify({ role }) }),
  updateUserRisk: (id: string, riskLevel: string) =>
    api<{ success: true; data: { id: string; riskLevel: string } }>(`/admin/users/${id}/risk`, { method: 'PATCH', body: JSON.stringify({ riskLevel }) }),
  getMoodEntries: (params?: { page?: number; limit?: number }) => {
    const sp = new URLSearchParams();
    if (params?.page) sp.set('page', String(params.page));
    if (params?.limit) sp.set('limit', String(params.limit));
    return api<{ success: true; data: AdminMoodEntry[]; meta: { page: number; limit: number; total: number } }>(`/admin/moods?${sp}`);
  },
  getJournalEntries: (params?: { page?: number; limit?: number }) => {
    const sp = new URLSearchParams();
    if (params?.page) sp.set('page', String(params.page));
    if (params?.limit) sp.set('limit', String(params.limit));
    return api<{ success: true; data: AdminJournalEntry[]; meta: { page: number; limit: number; total: number } }>(`/admin/journals?${sp}`);
  },
  getForumPosts: (params?: { page?: number; limit?: number }) => {
    const sp = new URLSearchParams();
    if (params?.page) sp.set('page', String(params.page));
    if (params?.limit) sp.set('limit', String(params.limit));
    return api<{ success: true; data: AdminForumPost[]; meta: { page: number; limit: number; total: number } }>(`/admin/forum-posts?${sp}`);
  },
  getHavenPairs: () =>
    api<{ success: true; data: AdminHavenPair[] }>('/admin/haven-pairs'),
  getGames: () =>
    api<{ success: true; data: AdminGame[] }>('/admin/games'),
  getFlaggedPosts: () =>
    api<{ success: true; data: { posts: unknown[]; comments: unknown[] } }>('/admin/flagged-posts'),
};

export interface AdminOverview {
  totalUsers: number;
  totalStudents: number;
  totalMoodEntries: number;
  totalJournalEntries: number;
  totalForumPosts: number;
  totalHavenPairs: number;
  totalGames: number;
  riskDistribution: { level: string; count: number }[];
  recentMoods: AdminMoodEntry[];
  recentJournals: AdminJournalEntry[];
}

export interface AdminAnalytics {
  totalStudents: number;
  riskDistribution: { _id: string; count: number }[];
  totalMoodEntries: number;
  totalJournalEntries: number;
}

export interface AdminUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  university?: string;
  riskLevel?: string;
  isActive?: boolean;
  createdAt: string;
}

export interface AdminMoodEntry {
  id: string;
  preSessionMood: number;
  postSessionMood?: number;
  sessionType: string;
  notes?: string;
  timestamp: string;
  user: { firstName: string; lastName: string; email: string };
}

export interface AdminJournalEntry {
  id: string;
  promptCategory: string;
  promptText: string;
  content: string;
  createdAt: string;
  user: { firstName: string; lastName: string; email: string };
}

export interface AdminForumPost {
  id: string;
  title: string;
  content: string;
  category: string;
  createdAt: string;
  user: { firstName: string; lastName: string; email: string };
}

export interface AdminHavenPair {
  id: string;
  anonymousId1: string;
  anonymousId2: string;
  status: string;
  isActive: boolean;
  startedAt: string;
  lastMessageAt?: string;
}

export interface AdminGame {
  id: string;
  title: string;
  description: string;
  gameType: string;
  isActive: boolean;
}
