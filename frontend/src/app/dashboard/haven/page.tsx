'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import {
  Plus,
  Send,
  Image as ImageIcon,
  Loader2,
  Shield,
  Settings,
  LogOut,
  X,
  MessageCircle,
  ChevronLeft,
} from 'lucide-react';
import Link from 'next/link';
import { havenApi, type HavenMessage, type HavenPair } from '@/lib/api';
import { useHavenSocket } from '@/hooks/useHavenSocket';
import { getAccessToken, getStoredUser } from '@/lib/auth';
import { useUploadThing } from '@/lib/uploadthing';

function formatTime(date: string) {
  const d = new Date(date);
  const now = new Date();
  const isToday = d.toDateString() === now.toDateString();
  if (isToday) return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  return d.toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export default function HavenPage() {
  const [status, setStatus] = useState<{ hasOptedIn: boolean; hasActivePair: boolean } | null>(null);
  const [current, setCurrent] = useState<HavenPair | null>(null);
  const [messages, setMessages] = useState<HavenMessage[]>([]);
  const [online, setOnline] = useState<{ userId: string; anonymousId: string }[]>([]);
  const [pairs, setPairs] = useState<{ pairId: string; palAnonymousId: string; lastMessageAt: string | null; isActive?: boolean }[]>([]);
  const [reactivating, setReactivating] = useState(false);
  const [mobileView, setMobileView] = useState<'list' | 'chat'>('list');
  const [loading, setLoading] = useState(true);
  const [findOpen, setFindOpen] = useState(false);
  const [onlineLoading, setOnlineLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [input, setInput] = useState('');
  const [mediaUrls, setMediaUrls] = useState<string[]>([]);
  const [error, setError] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const token = typeof window !== 'undefined' ? getAccessToken() : null;

  const handleNewMessage = useCallback((msg: HavenMessage) => {
    setMessages((prev) => {
      if (prev.some((m) => m.id === msg.id)) return prev;
      return [...prev, msg];
    });
  }, []);

  const handleRead = useCallback((messageId: string) => {
    setMessages((prev) =>
      prev.map((m) => (m.id === messageId ? { ...m, isRead: true, readAt: new Date().toISOString() } : m))
    );
  }, []);

  useHavenSocket(token, handleNewMessage, handleRead);

  const loadStatus = useCallback(async () => {
    try {
      const res = await havenApi.getStatus();
      if (res.success) setStatus(res.data);
    } catch {
      setStatus({ hasOptedIn: false, hasActivePair: false });
    }
  }, []);

  const loadCurrent = useCallback(async () => {
    try {
      const res = await havenApi.getCurrent();
      if (res.success && res.data) setCurrent(res.data);
    } catch {
      setCurrent(null);
    }
  }, []);

  const loadMessages = useCallback(async () => {
    if (!current?.pairId) return;
    try {
      const [msgRes, _] = await Promise.all([
        havenApi.getMessages(),
        havenApi.markAllRead().catch(() => {}),
      ]);
      if (msgRes.success) setMessages(msgRes.data);
    } catch {
      setMessages([]);
    }
  }, [current?.pairId]);

  const loadPairs = useCallback(async () => {
    try {
      const res = await havenApi.getPairs();
      if (res.success) setPairs(res.data);
    } catch {
      setPairs([]);
    }
  }, []);

  const loadOnline = useCallback(async () => {
    setOnlineLoading(true);
    setError('');
    try {
      await havenApi.ping();
      const res = await havenApi.getOnline();
      if (res.success) {
        setOnline(res.data.online);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load');
      setOnline([]);
    } finally {
      setOnlineLoading(false);
    }
  }, []);

  useEffect(() => {
    const run = async () => {
      setLoading(true);
      await loadStatus();
      await loadPairs();
      setLoading(false);
    };
    run();
  }, [loadStatus, loadPairs]);

  useEffect(() => {
    if (status?.hasActivePair) {
      loadCurrent();
    } else {
      setCurrent(null);
      setMessages([]);
    }
  }, [status?.hasActivePair, loadCurrent]);

  useEffect(() => {
    if (current?.pairId) {
      loadMessages();
      setMobileView('chat');
    }
  }, [current?.pairId, loadMessages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (!status?.hasOptedIn || !findOpen) return;
    const id = setInterval(() => {
      havenApi.ping().catch(() => {});
    }, 2 * 60 * 1000);
    return () => clearInterval(id);
  }, [status?.hasOptedIn, findOpen]);

  const handleFindClick = () => {
    if (!status?.hasOptedIn) return;
    setFindOpen(true);
    loadOnline();
  };

  const handleConnect = async (partnerId: string) => {
    setError('');
    try {
      const res = await havenApi.requestPal(partnerId);
      if (res.success && res.data) {
        const d = res.data as unknown as { id: string; anonymousId1: string; anonymousId2: string; startedAt?: string };
        setCurrent({
          pairId: d.id,
          myAnonymousId: d.anonymousId1,
          palAnonymousId: d.anonymousId2,
          startedAt: d.startedAt,
        });
        setFindOpen(false);
        setMobileView('chat');
        loadStatus();
        loadCurrent();
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to connect');
    }
  };

  const { startUpload, isUploading } = useUploadThing('havenImage', {
    onClientUploadComplete: (res) => {
      if (res) setMediaUrls((prev) => [...prev, ...res.map((f) => f.url)]);
    },
  });

  const handleSend = async () => {
    const text = input.trim();
    if ((!text && mediaUrls.length === 0) || sending || !current) return;
    setSending(true);
    setError('');
    try {
      const res = await havenApi.sendMessage(text, mediaUrls);
      if (res.success) {
        setMessages((prev) => [...prev, res.data]);
        setInput('');
        setMediaUrls([]);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to send');
    } finally {
      setSending(false);
    }
  };

  const handleEndChat = async () => {
    try {
      await havenApi.endPair();
      setCurrent(null);
      setMessages([]);
      loadStatus();
      loadPairs();
    } catch {
      setError('Failed to end chat');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[300px]">
        <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
      </div>
    );
  }

  if (!status?.hasOptedIn) {
    return (
      <div className="p-4 sm:p-6 w-full max-w-5xl mx-auto">
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">Haven Pal Matching</h1>
        <p className="text-gray-600 text-sm sm:text-base mb-6">Find support in our anonymous community.</p>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 sm:p-8 text-center">
          <MessageCircle className="w-16 h-16 text-primary-500 mx-auto mb-4" />
          <h2 className="text-lg font-semibold text-gray-900 mb-2">Enable Haven Pal First</h2>
          <p className="text-gray-600 text-sm mb-6">
            You need to opt in to Haven Pal in settings before you can find and chat with peers. This allows others to message you too.
          </p>
          <Link
            href="/dashboard/settings"
            className="inline-flex items-center gap-2 px-6 py-3 bg-primary-600 text-white rounded-xl font-medium hover:bg-primary-700 transition-colors"
          >
            <Settings className="w-5 h-5" />
            Go to Settings
          </Link>
        </div>
      </div>
    );
  }

  const myId = current?.myAnonymousId;
  const palId = current?.palAnonymousId;
  const myUserId = getStoredUser()?.id;
  const chatList = current
    ? [
        { pairId: current.pairId, palAnonymousId: palId ?? 'Your Haven Pal', isActive: true },
        ...pairs.filter((p) => p.pairId !== current.pairId).map((p) => ({ ...p, isActive: p.isActive ?? false })),
      ]
    : pairs.map((p) => ({ ...p, isActive: p.isActive ?? false }));

  const handleSelectChat = async (c: { pairId: string; palAnonymousId: string; isActive: boolean }) => {
    if (c.isActive && current?.pairId === c.pairId) {
      setMobileView('chat');
      return;
    }
    if (c.isActive) return;
    setError('');
    setReactivating(true);
    try {
      const res = await havenApi.reactivatePair(c.pairId);
      if (res.success && res.data) {
        setCurrent({
          pairId: res.data.pairId,
          myAnonymousId: res.data.myAnonymousId,
          palAnonymousId: res.data.palAnonymousId,
          startedAt: res.data.startedAt,
        });
        setMobileView('chat');
        loadStatus();
        loadPairs();
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not reopen chat');
    } finally {
      setReactivating(false);
    }
  };

  const showListOnMobile = mobileView === 'list' || !current;
  const showChatOnMobile = mobileView === 'chat' && current;

  return (
    <div className="flex-1 min-h-0 flex flex-col p-2 sm:p-4 overflow-hidden">
      <div className="relative flex flex-1 min-h-0 w-full max-w-6xl mx-auto rounded-xl overflow-hidden border border-gray-200 bg-white shadow-sm md:max-h-[780px]">
      {/* Left sidebar - full screen on mobile when list, side-by-side on desktop */}
      <div className={`${showListOnMobile ? 'flex' : 'hidden'} md:flex w-full md:w-64 lg:w-72 flex-shrink-0 border-r border-gray-200 flex-col bg-white absolute md:relative inset-0 md:inset-auto z-10 md:z-auto`}>
        <div className="p-3 border-b border-gray-100 flex items-center justify-between">
          <h2 className="font-semibold text-gray-900 text-sm">Haven Pal</h2>
          <button
            onClick={handleFindClick}
            className="w-9 h-9 rounded-full bg-primary-600 text-white flex items-center justify-center hover:bg-primary-700 transition-colors flex-shrink-0"
            title="New chat"
          >
            <Plus className="w-5 h-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto">
          {chatList.length === 0 ? (
            <div className="p-4 text-center">
              <p className="text-sm text-gray-500">No chats yet</p>
              <p className="text-xs text-gray-400 mt-1">Tap + to find a peer</p>
            </div>
          ) : (
            chatList.map((c) => (
              <button
                key={c.pairId}
                onClick={() => handleSelectChat(c)}
                disabled={reactivating}
                className={`w-full flex items-center gap-3 p-3 text-left transition-colors border-b border-gray-50 last:border-0 disabled:opacity-70 ${
                  c.isActive ? 'bg-primary-50 border-l-4 border-l-primary-600' : 'hover:bg-gray-50'
                }`}
              >
                <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center flex-shrink-0">
                  <span className="text-primary-600 font-semibold text-sm">{(c.palAnonymousId ?? '?').slice(0, 2)}</span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-gray-900 text-sm truncate">{c.palAnonymousId}</p>
                  <p className="text-xs text-gray-500 truncate">{c.isActive ? 'Active' : 'Tap to continue'}</p>
                </div>
              </button>
            ))
          )}
        </div>
      </div>

      {/* Right - active chat or empty state */}
      <div className={`${showChatOnMobile ? 'flex' : 'hidden'} md:flex flex-1 flex-col min-w-0 min-h-0 bg-gray-50 absolute md:relative inset-0 md:inset-auto ml-0 md:ml-0`}>
        {current ? (
          <div className="flex flex-col flex-1 min-h-0">
            <div className="flex items-center justify-between px-3 sm:px-4 py-3 bg-white border-b border-gray-200 flex-shrink-0">
              <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                <button onClick={() => setMobileView('list')} className="md:hidden p-2 -ml-2 hover:bg-gray-100 rounded-lg flex-shrink-0">
                  <ChevronLeft className="w-5 h-5 text-gray-600" />
                </button>
                <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center">
                  <span className="text-primary-600 font-semibold text-sm">{palId?.slice(0, 2) ?? '?'}</span>
                </div>
                <div className="min-w-0">
                  <h2 className="font-semibold text-gray-900 text-sm sm:text-base truncate">{palId ?? 'Your Haven Pal'}</h2>
                  <p className="text-xs text-green-600">Online now</p>
                </div>
              </div>
              <button
                onClick={handleEndChat}
                className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Safe Exit</span>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-3 min-h-0">
              {messages.map((msg) => {
                const isMe = myUserId && msg.senderId === myUserId;
                return (
                  <div key={msg.id} className={`flex gap-2 ${isMe ? 'flex-row-reverse' : ''}`}>
                    <div className={`flex gap-1.5 sm:gap-2 max-w-[92%] sm:max-w-[85%] ${isMe ? 'flex-row-reverse' : ''}`}>
                      <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center flex-shrink-0">
                        <span className="text-primary-600 text-xs font-medium">{(isMe ? myId : palId)?.slice(0, 2) ?? '?'}</span>
                      </div>
                      <div className={`rounded-2xl px-4 py-2 ${isMe ? 'bg-primary-500 text-white' : 'bg-white border border-gray-200 text-gray-900'}`}>
                        <p className="text-sm font-medium mb-0.5">{isMe ? myId : palId}</p>
                        {msg.content && <p className="text-sm whitespace-pre-wrap break-words">{msg.content}</p>}
                        {msg.mediaUrls && msg.mediaUrls.length > 0 && (
                          <div className="mt-2 flex flex-wrap gap-2">
                            {msg.mediaUrls.map((url) => (
                              <a key={url} href={url} target="_blank" rel="noopener noreferrer" className="block">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={url} alt="Shared" className="w-24 h-24 sm:w-28 sm:h-28 rounded-lg object-cover" />
                              </a>
                            ))}
                          </div>
                        )}
                        <div className="flex items-center justify-end gap-1 mt-1">
                          <span className="text-xs opacity-80">{formatTime(msg.createdAt)}</span>
                          {isMe && <span className="text-xs">{msg.isRead ? '✓✓' : '✓'}</span>}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            {error && <div className="px-4 py-2 bg-red-50 text-red-700 text-sm">{error}</div>}

            <div className="p-3 sm:p-4 bg-white border-t border-gray-200 flex-shrink-0">
              {mediaUrls.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-2">
                  {mediaUrls.map((url) => (
                    <div key={url} className="relative">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={url} alt="Preview" className="w-14 h-14 rounded-lg object-cover" />
                      <button type="button" onClick={() => setMediaUrls((p) => p.filter((u) => u !== url))} className="absolute -top-1 -right-1 w-5 h-5 bg-gray-800 text-white rounded-full flex items-center justify-center text-xs">
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
              <div className="flex gap-2 min-w-0">
                <input type="file" accept="image/*" className="hidden" id="haven-image" onChange={(e) => { const f = e.target.files; if (f?.length) startUpload(Array.from(f)); e.target.value = ''; }} />
                <label htmlFor="haven-image" className="flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-600 cursor-pointer flex-shrink-0 disabled:opacity-50">
                  {isUploading ? <Loader2 className="w-4 h-4 sm:w-5 sm:h-5 animate-spin" /> : <ImageIcon className="w-4 h-4 sm:w-5 sm:h-5" />}
                </label>
                <input type="text" value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSend()} placeholder="Type a message..." className="flex-1 min-w-0 px-3 sm:px-4 py-2 sm:py-2.5 text-sm sm:text-base rounded-xl border border-gray-200 bg-white text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500" />
                <button onClick={handleSend} disabled={sending || (!input.trim() && mediaUrls.length === 0)} className="p-2 sm:p-2.5 bg-primary-600 text-white rounded-xl hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0">
                  {sending ? <Loader2 className="w-4 h-4 sm:w-5 sm:h-5 animate-spin" /> : <Send className="w-4 h-4 sm:w-5 sm:h-5" />}
                </button>
              </div>
              <p className="text-xs text-gray-500 mt-2 flex items-center gap-1"><Shield className="w-3.5 h-3.5" />End-to-end encrypted</p>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
            <div className="w-20 h-20 rounded-full bg-primary-100 flex items-center justify-center mb-4">
              <MessageCircle className="w-10 h-10 text-primary-600" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-1">Start a conversation</h3>
            <p className="text-sm text-gray-500 mb-6 max-w-sm">Connect with a peer for anonymous, supportive chat. Tap + to find someone online.</p>
            <button onClick={handleFindClick} className="flex items-center gap-2 px-6 py-3 bg-primary-600 text-white rounded-xl font-medium hover:bg-primary-700 transition-colors">
              <Plus className="w-5 h-5" />
              Find a Haven Pal
            </button>
            {error && <p className="text-red-600 text-sm mt-4">{error}</p>}
            <div className="flex items-center gap-2 mt-8 p-3 bg-primary-50/50 rounded-xl">
              <Shield className="w-5 h-5 text-primary-600 flex-shrink-0" />
              <p className="text-xs text-gray-600 text-left">Your identity stays anonymous. No real names or emails are shared.</p>
            </div>
          </div>
        )}
      </div>

      {findOpen && (
        <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/50" onClick={() => setFindOpen(false)}>
          <div
            className="bg-white rounded-t-2xl sm:rounded-xl shadow-xl w-full sm:max-w-md lg:max-w-lg max-h-[85vh] sm:max-h-[80vh] overflow-hidden pb-[env(safe-area-inset-bottom)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-4 border-b border-gray-200">
              <h3 className="font-semibold text-gray-900">Find Haven Pal</h3>
              <button onClick={() => setFindOpen(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 overflow-y-auto max-h-[60vh]">
              {onlineLoading ? (
                <div className="flex justify-center py-8">
                  <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
                </div>
              ) : online.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No one available right now. Enable Haven Pal in settings and check back—others who have opted in will appear here when they&apos;re active.</p>
              ) : (
                <div className="space-y-2">
                  {online.map((u) => (
                    <button
                      key={u.userId}
                      onClick={() => handleConnect(u.userId)}
                      className="w-full flex items-center gap-3 p-3 rounded-xl border border-gray-200 hover:border-primary-400 hover:bg-primary-50 transition-colors text-left"
                    >
                      <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center">
                        <span className="text-primary-600 font-semibold text-sm">{u.anonymousId.slice(0, 2)}</span>
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{u.anonymousId}</p>
                        <p className="text-xs text-green-600">Online</p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
              {error && <p className="text-red-600 text-sm mt-2">{error}</p>}
            </div>
          </div>
        </div>
      )}
      </div>
    </div>
  );
}
