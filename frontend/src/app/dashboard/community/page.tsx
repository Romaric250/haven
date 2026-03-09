'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import {
  Send,
  Heart,
  MessageCircle,
  Share2,
  ChevronRight,
  TrendingUp,
  CheckCircle2,
  XCircle,
  Loader2,
  Plus,
  Image,
  Video,
  X,
  ChevronDown,
  ExternalLink,
  ThumbsUp,
  Reply,
  MoreVertical,
  Pencil,
  Trash2,
} from 'lucide-react';
import { forumApi, type ForumPost, type ForumComment, type Category } from '@/lib/api';
import { useUploadThing } from '@/lib/uploadthing';
import { ShareModal } from './components/ShareModal';
import { EditPostModal } from './components/EditPostModal';
import { DeletePostModal } from './components/DeletePostModal';

const MY_POSTS_KEY = 'femental_my_posts';

function getMyPosts(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = sessionStorage.getItem(MY_POSTS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function removeMyPost(id: string) {
  if (typeof window === 'undefined') return;
  const ids = getMyPosts().filter((x) => x !== id);
  sessionStorage.setItem(MY_POSTS_KEY, JSON.stringify(ids));
}

const CATEGORY_LABELS: Record<string, string> = {
  general: 'All Posts',
  academic_stress: 'Academic Stress',
  loneliness: 'Loneliness',
  small_wins: 'Small Wins',
  relationships: 'Relationships',
  anxiety: 'Anxiety',
  stress: 'Stress',
  academics: 'Academics',
  celebration: 'Celebration',
};

function formatTimeAgo(date: string) {
  const d = new Date(date);
  const now = new Date();
  const diff = Math.floor((now.getTime() - d.getTime()) / 1000);
  if (diff < 60) return 'Just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
  return d.toLocaleDateString();
}

function AvatarPlaceholder({ name }: { name: string }) {
  const colors = ['bg-primary-100 text-primary-600', 'bg-secondary-100 text-secondary-600', 'bg-primary-200 text-primary-700'];
  const idx = name.split('').reduce((a, c) => a + c.charCodeAt(0), 0) % colors.length;
  const initial = name.split(' ').map((w) => w[0]).join('').slice(0, 2);
  return (
    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold text-sm flex-shrink-0 ${colors[idx]}`}>
      {initial}
    </div>
  );
}

function buildCommentTree(comments: ForumComment[]) {
  const byId = new Map<string, ForumComment & { replies: ForumComment[] }>();
  comments.forEach((c) => byId.set(c.id, { ...c, replies: [] }));
  const roots: (ForumComment & { replies: ForumComment[] })[] = [];
  comments.forEach((c) => {
    const node = byId.get(c.id)!;
    if (!c.parentCommentId) roots.push(node);
    else {
      const parent = byId.get(c.parentCommentId);
      if (parent) parent.replies.push(node);
      else roots.push(node);
    }
  });
  return roots;
}

function MediaGrid({ urls }: { urls: string[] }) {
  if (urls.length === 1) {
    const isVideo = urls[0].match(/\.(mp4|webm|ogg)$/i);
    return (
      <div className="aspect-[4/3] max-h-80 w-full bg-gray-100 rounded-xl overflow-hidden">
        {isVideo ? (
          <video src={urls[0]} className="w-full h-full object-cover" muted playsInline />
        ) : (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img src={urls[0]} alt="Post media" className="w-full h-full object-cover" />
        )}
      </div>
    );
  }
  return (
    <div className={`grid gap-1 rounded-xl overflow-hidden ${urls.length === 2 ? 'grid-cols-2' : 'grid-cols-3'}`}>
      {urls.slice(0, 6).map((url) => {
        const isVideo = url.match(/\.(mp4|webm|ogg)$/i);
        return (
          <div key={url} className="aspect-square bg-gray-100">
            {isVideo ? (
              <video src={url} className="w-full h-full object-cover" muted playsInline />
            ) : (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img src={url} alt="Post media" className="w-full h-full object-cover" />
            )}
          </div>
        );
      })}
    </div>
  );
}

function ExpandedPostContent({
  post,
  onVote,
  onComment,
  onReply,
  onVoteComment,
}: {
  post: ForumPost;
  onVote: (vote: 'up' | 'down') => void;
  onComment: (content: string) => Promise<void>;
  onReply: (parentId: string, content: string) => Promise<void>;
  onVoteComment: (commentId: string, vote: 'up' | 'down') => Promise<void>;
}) {
  const [commentContent, setCommentContent] = useState('');
  const [postingComment, setPostingComment] = useState(false);
  const [replyingToId, setReplyingToId] = useState<string | null>(null);
  const [replyContent, setReplyContent] = useState('');
  const [postingReply, setPostingReply] = useState(false);


  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentContent.trim()) return;
    setPostingComment(true);
    try {
      await onComment(commentContent.trim());
      setCommentContent('');
    } finally {
      setPostingComment(false);
    }
  };

  const handleAddReply = async (parentId: string) => {
    if (!replyContent.trim()) return;
    setPostingReply(true);
    try {
      await onReply(parentId, replyContent.trim());
      setReplyContent('');
      setReplyingToId(null);
    } finally {
      setPostingReply(false);
    }
  };

  return (
    <div className="border-t border-gray-100 mt-4 pt-4">
      {/* Comments section only - no duplicate post content */}
      <h4 className="font-semibold text-gray-900 text-sm mb-3">Comments ({post.commentCount})</h4>

      {/* Comment form */}
      {!post.isLocked && (
        <form onSubmit={handleAddComment} className="mt-4">
          <div className="flex gap-3 items-end">
            <textarea
              value={commentContent}
              onChange={(e) => setCommentContent(e.target.value)}
              placeholder="Add a comment..."
              rows={2}
              className="flex-1 px-4 py-3 rounded-xl border border-gray-200 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 resize-none text-sm"
            />
            <button
              type="submit"
              disabled={postingComment || !commentContent.trim()}
              className="flex items-center justify-center gap-2 bg-primary-600 hover:bg-primary-500 disabled:opacity-50 text-white font-medium px-5 py-3 rounded-xl text-sm shrink-0"
            >
              {postingComment ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              Comment
            </button>
          </div>
        </form>
      )}

      {/* Comments list */}
      <div className="mt-4 space-y-3">
        {buildCommentTree(post.comments || []).map((c) => {
          const node = c as typeof c & { replies: ForumComment[] };
          return (
            <div key={c.id} className="space-y-2">
              <div className="bg-gray-50 rounded-xl p-3 flex gap-3">
                <AvatarPlaceholder name={c.anonymousId} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-gray-900 text-sm">{c.anonymousId}</span>
                    <span className="text-gray-400 text-xs">{formatTimeAgo(c.createdAt)}</span>
                  </div>
                  <p className="mt-0.5 text-gray-700 text-sm">{c.content}</p>
                  <div className="flex items-center gap-3 mt-2">
                    <button
                      onClick={() => onVoteComment(c.id, 'up')}
                      className="flex items-center gap-1 text-gray-500 hover:text-primary-600 text-xs"
                    >
                      <ThumbsUp className="w-3.5 h-3.5" />
                      <span>{c.upvotes}</span>
                    </button>
                    {!post.isLocked && (
                      <button
                        onClick={() => setReplyingToId(replyingToId === c.id ? null : c.id)}
                        className="flex items-center gap-1 text-gray-500 hover:text-primary-600 text-xs"
                      >
                        <Reply className="w-3.5 h-3.5" />
                        Comment
                      </button>
                    )}
                  </div>
                  {replyingToId === c.id && !post.isLocked && (
                    <div className="mt-3 flex gap-2 items-end">
                      <textarea
                        value={replyContent}
                        onChange={(e) => setReplyContent(e.target.value)}
                        placeholder="Write a reply..."
                        rows={2}
                        className="flex-1 px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                      />
                      <div className="flex gap-1 shrink-0">
                        <button
                          onClick={() => handleAddReply(c.id)}
                          disabled={postingReply || !replyContent.trim()}
                          className="px-3 py-2 bg-primary-600 text-white rounded-lg text-xs font-medium disabled:opacity-50"
                        >
                          {postingReply ? <Loader2 className="w-3 h-3 animate-spin" /> : 'Send'}
                        </button>
                        <button
                          onClick={() => { setReplyingToId(null); setReplyContent(''); }}
                          className="px-3 py-2 text-gray-500 text-xs"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
              {node.replies?.length > 0 && (
                <div className="ml-10 pl-3 border-l-2 border-gray-100 space-y-2">
                  {node.replies.map((r) => (
                    <div key={r.id} className="bg-gray-50/80 rounded-lg p-2.5 flex gap-2">
                      <AvatarPlaceholder name={r.anonymousId} />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-gray-900 text-xs">{r.anonymousId}</span>
                          <span className="text-gray-400 text-xs">{formatTimeAgo(r.createdAt)}</span>
                        </div>
                        <p className="mt-0.5 text-gray-700 text-sm">{r.content}</p>
                        <button
                          onClick={() => onVoteComment(r.id, 'up')}
                          className="flex items-center gap-1 text-gray-500 hover:text-primary-600 text-xs mt-1"
                        >
                          <ThumbsUp className="w-3 h-3" />
                          <span>{r.upvotes}</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <Link
        href={`/dashboard/community/${post.id}`}
        className="mt-4 inline-flex items-center gap-2 text-primary-600 hover:text-primary-500 font-medium text-sm"
      >
        View full post <ExternalLink className="w-4 h-4" />
      </Link>
    </div>
  );
}

export default function CommunityPage() {
  const [posts, setPosts] = useState<ForumPost[]>([]);
  const [latestPosts, setLatestPosts] = useState<ForumPost[]>([]);
  const [trendingPosts, setTrendingPosts] = useState<ForumPost[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [posting, setPosting] = useState(false);
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('general');
  const [selectedCategory, setSelectedCategory] = useState('general');
  const [meta, setMeta] = useState({ page: 1, limit: 20, total: 0 });
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [mediaUrls, setMediaUrls] = useState<string[]>([]);
  const [mediaTypes, setMediaTypes] = useState<Record<string, string>>({});
  const [uploading, setUploading] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [expandedPost, setExpandedPost] = useState<ForumPost | null>(null);
  const [sharePost, setSharePost] = useState<{ url: string; title: string } | null>(null);
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null);
  const [editPost, setEditPost] = useState<ForumPost | null>(null);
  const [deletePostId, setDeletePostId] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpenId(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const { startUpload, isUploading } = useUploadThing('postMedia', {
    onClientUploadComplete: (res) => {
      if (res) {
        setMediaUrls((prev) => [...prev, ...res.map((f) => f.url)]);
        setMediaTypes((prev) => {
          const next = { ...prev };
          res.forEach((f) => { next[f.url] = f.type || 'image'; });
          return next;
        });
      }
      setUploading(false);
    },
    onUploadError: () => {
      setError('Upload failed');
      setUploading(false);
    },
  });

  const loadCategories = async () => {
    try {
      const res = await forumApi.getCategories();
      if (res.success) setCategories(res.data);
    } catch {
      setCategories([
        { id: 'general', label: 'All Posts' },
        { id: 'academic_stress', label: 'Academic Stress' },
        { id: 'loneliness', label: 'Loneliness' },
        { id: 'small_wins', label: 'Small Wins' },
        { id: 'relationships', label: 'Relationships' },
      ]);
    }
  };

  const loadPosts = async () => {
    setLoading(true);
    try {
      const [postsRes, latestRes, trendingRes] = await Promise.all([
        forumApi.getPosts({
          page: 1,
          limit: 20,
          category: selectedCategory === 'general' ? undefined : selectedCategory,
        }),
        forumApi.getPosts({ page: 1, limit: 5, sort: 'latest' }),
        forumApi.getPosts({ page: 1, limit: 5, sort: 'trending' }),
      ]);
      if (postsRes.success) {
        setPosts(postsRes.data);
        setMeta(postsRes.meta);
      }
      if (latestRes.success) setLatestPosts(latestRes.data);
      if (trendingRes.success) setTrendingPosts(trendingRes.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load posts');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  useEffect(() => {
    loadPosts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCategory]);

  const handleExpand = async (post: ForumPost) => {
    if (expandedId === post.id) {
      setExpandedId(null);
      setExpandedPost(null);
      return;
    }
    setExpandedId(post.id);
    try {
      const res = await forumApi.getPost(post.id);
      if (res.success) setExpandedPost(res.data);
    } catch {
      setExpandedId(null);
    }
  };

  const handleDeletePost = async (postId: string) => {
    setMenuOpenId(null);
    try {
      await forumApi.deletePost(postId);
      removeMyPost(postId);
      setPosts((prev) => prev.filter((p) => p.id !== postId));
      if (expandedId === postId) {
        setExpandedId(null);
        setExpandedPost(null);
      }
      setDeletePostId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete post');
    }
  };

  const handleEditSave = async (postId: string, content: string) => {
    try {
      const res = await forumApi.updatePost(postId, { content });
      if (res.success) {
        setPosts((prev) => prev.map((p) => (p.id === postId ? { ...p, content: res.data.content } : p)));
        if (expandedPost?.id === postId) {
          setExpandedPost((p) => (p ? { ...p, content: res.data.content } : null));
        }
        setEditPost(null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update post');
      throw err;
    }
  };

  const handleVote = async (postId: string, vote: 'up' | 'down') => {
    try {
      const res = await forumApi.votePost(postId, vote);
      if (res.success) {
        const update = { upvotes: res.data.upvotes, downvotes: res.data.downvotes, userVoted: res.data.userVoted };
        setPosts((prev) => prev.map((p) => (p.id === postId ? { ...p, ...update } : p)));
        if (expandedPost?.id === postId) {
          setExpandedPost((p) => (p ? { ...p, ...update } : null));
        }
      }
    } catch {
      // ignore
    }
  };

  const handleComment = async (postId: string, content: string) => {
    const res = await forumApi.addComment(postId, { content });
    if (res.success && expandedPost?.id === postId) {
      const full = await forumApi.getPost(postId);
      if (full.success) setExpandedPost(full.data);
    }
  };

  const handleReply = async (postId: string, parentId: string, content: string) => {
    const res = await forumApi.addComment(postId, { content, parentCommentId: parentId });
    if (res.success && expandedPost?.id === postId) {
      const full = await forumApi.getPost(postId);
      if (full.success) setExpandedPost(full.data);
    }
  };

  const handleVoteComment = async (commentId: string, vote: 'up' | 'down') => {
    if (!expandedPost) return;
    try {
      const res = await forumApi.voteComment(commentId, vote);
      if (res.success) {
        setExpandedPost((p) =>
          p
            ? {
                ...p,
                comments: (p.comments || []).map((c) =>
                  c.id === commentId ? { ...c, upvotes: res.data.upvotes, downvotes: res.data.downvotes } : c
                ),
              }
            : null
        );
      }
    } catch {
      // ignore
    }
  };

  const handlePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    setPosting(true);
    setError('');
    try {
      const res = await forumApi.createPost({
        content: content.trim(),
        category,
        mediaUrls: mediaUrls.length ? mediaUrls : undefined,
      });
      if (res.success && res.data) {
        if (typeof window !== 'undefined') {
          try {
            const ids = JSON.parse(sessionStorage.getItem('femental_my_posts') || '[]');
            ids.push(res.data.id);
            sessionStorage.setItem('femental_my_posts', JSON.stringify(ids));
          } catch {
            // ignore
          }
        }
      }
      setContent('');
      setCategory('general');
      setMediaUrls([]);
      setMediaTypes({});
      setModalOpen(false);
      loadPosts();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to post');
    } finally {
      setPosting(false);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files?.length) return;
    setUploading(true);
    startUpload(Array.from(files));
    e.target.value = '';
  };

  const removeMedia = (url: string) => {
    setMediaUrls((prev) => prev.filter((u) => u !== url));
    setMediaTypes((prev) => {
      const next = { ...prev };
      delete next[url];
      return next;
    });
  };

  const closeModal = () => {
    setModalOpen(false);
    setContent('');
    setMediaUrls([]);
    setMediaTypes({});
    setError('');
  };

  const isVideo = (url: string) => (mediaTypes[url] || '').startsWith('video/');

  const shareUrl = typeof window !== 'undefined' ? `${window.location.origin}/dashboard/community` : '';

  return (
    <div className="min-h-screen bg-[#f5f3f7]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Main feed */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-6">
              <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Community</h1>
              <button
                onClick={() => setModalOpen(true)}
                className="flex items-center justify-center w-11 h-11 rounded-full bg-primary-600 hover:bg-primary-500 text-white shadow-lg transition-colors"
                aria-label="New post"
              >
                <Plus className="w-5 h-5" />
              </button>
            </div>

            {modalOpen && (
              <div
                className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
                onClick={(e) => e.target === e.currentTarget && closeModal()}
              >
                <div
                  className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-hidden flex flex-col"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex items-center justify-between p-4 border-b border-gray-100">
                    <h2 className="font-semibold text-gray-900">New Post</h2>
                    <button onClick={closeModal} className="p-2 rounded-lg text-gray-500 hover:bg-gray-100" aria-label="Close">
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                  <form onSubmit={handlePost} className="flex flex-col flex-1 min-h-0">
                    <div className="p-4 flex-1 overflow-auto">
                      <textarea
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        placeholder="Share your thoughts anonymously... How are you feeling today?"
                        rows={4}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 resize-none"
                      />
                      <div className="mt-3">
                        <input ref={fileInputRef} type="file" accept="image/*,video/*" multiple className="hidden" onChange={handleFileSelect} />
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          disabled={uploading || isUploading}
                          className="flex items-center gap-2 text-gray-600 hover:text-primary-600 text-sm"
                        >
                          {(uploading || isUploading) ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Image className="w-4 h-4" aria-hidden /><Video className="w-4 h-4" aria-hidden /></>}
                          Add image or video
                        </button>
                        {mediaUrls.length > 0 && (
                          <div className="flex flex-wrap gap-2 mt-2">
                            {mediaUrls.map((url) => (
                              <div key={url} className="relative group">
                                {isVideo(url) ? (
                                  <video src={url} className="w-20 h-20 object-cover rounded-lg" muted />
                                ) : (
                                  /* eslint-disable-next-line @next/next/no-img-element */
                                  <img src={url} alt="Upload preview" className="w-20 h-20 object-cover rounded-lg" />
                                )}
                                <button type="button" onClick={() => removeMedia(url)} className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-red-500 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                  <X className="w-3 h-3" />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                      <div className="mt-3">
                        <select
                          value={category}
                          onChange={(e) => setCategory(e.target.value)}
                          className="text-sm rounded-lg border border-gray-200 text-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                        >
                          {categories.map((c) => (
                            <option key={c.id} value={c.id}>{c.label}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div className="p-4 border-t border-gray-100">
                      <button
                        type="submit"
                        disabled={posting || !content.trim()}
                        className="w-full flex items-center justify-center gap-2 bg-primary-600 hover:bg-primary-500 disabled:opacity-50 text-white font-semibold py-3 rounded-xl transition-colors"
                      >
                        {posting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                        Post Anonymously
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {error && (
              <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-100 text-red-700 text-sm">
                {error}
              </div>
            )}

            <div className="flex flex-wrap gap-2 mb-6">
              {categories.slice(0, 6).map((c) => (
                <button
                  key={c.id}
                  onClick={() => setSelectedCategory(c.id)}
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                    selectedCategory === c.id ? 'bg-primary-600 text-white shadow-sm' : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>

            {loading ? (
              <div className="flex justify-center py-16">
                <Loader2 className="w-8 h-8 text-primary-500 animate-spin" />
              </div>
            ) : posts.length === 0 ? (
              <div className="bg-white rounded-2xl border border-gray-200 p-16 text-center">
                <MessageCircle className="w-14 h-14 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600">No posts yet. Be the first to share.</p>
              </div>
            ) : (
              <div className="space-y-4 max-w-2xl">
                {posts.map((post) => (
                  <div
                    key={post.id}
                    className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden hover:shadow-md transition-shadow"
                  >
                    <div className="p-4">
                      <div className="flex items-center gap-3">
                        <AvatarPlaceholder name={post.anonymousId} />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-semibold text-gray-900">{post.anonymousId}</span>
                            <span className="text-gray-400 text-sm">·</span>
                            <span className="text-gray-400 text-sm">{formatTimeAgo(post.createdAt)}</span>
                            <span className="text-primary-600 text-xs font-medium ml-1">
                              {CATEGORY_LABELS[post.category] || post.category}
                            </span>
                          </div>
                        </div>
                        {typeof window !== 'undefined' && getMyPosts().includes(post.id) && (
                          <div className="relative shrink-0" ref={menuOpenId === post.id ? menuRef : undefined}>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setMenuOpenId(menuOpenId === post.id ? null : post.id);
                              }}
                              className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 hover:text-gray-700 transition-colors"
                              aria-label="More options"
                            >
                              <MoreVertical className="w-5 h-5" />
                            </button>
                            {menuOpenId === post.id && (
                              <div className="absolute right-0 top-full mt-1 py-1 w-40 bg-white rounded-xl shadow-lg border border-gray-200 z-10">
                                <button
                                  onClick={() => { setMenuOpenId(null); setEditPost(post); }}
                                  className="flex items-center gap-2 w-full px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50"
                                >
                                  <Pencil className="w-4 h-4" />
                                  Edit
                                </button>
                                <button
                                  onClick={() => { setMenuOpenId(null); setDeletePostId(post.id); }}
                                  className="flex items-center gap-2 w-full px-4 py-2.5 text-sm text-red-600 hover:bg-red-50"
                                >
                                  <Trash2 className="w-4 h-4" />
                                  Delete
                                </button>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                      <p className="mt-3 text-gray-700 whitespace-pre-wrap line-clamp-3">{post.content}</p>
                      {post.mediaUrls && post.mediaUrls.length > 0 && (
                        <div className="mt-3">
                          <MediaGrid urls={post.mediaUrls.slice(0, 3)} />
                        </div>
                      )}
                      <div className="mt-4 flex items-center gap-6">
                        <button
                          onClick={(e) => { e.stopPropagation(); handleVote(post.id, 'up'); }}
                          className={`flex items-center gap-1.5 transition-colors ${
                            post.userVoted === 'up' ? 'text-red-500' : 'text-gray-500 hover:text-red-500'
                          }`}
                        >
                          <Heart className={`w-5 h-5 ${post.userVoted === 'up' ? 'fill-current' : ''}`} />
                          <span className="text-sm font-medium">{post.upvotes} Support</span>
                        </button>
                        <button
                          onClick={() => handleExpand(post)}
                          className="flex items-center gap-1.5 text-gray-500 hover:text-primary-600 transition-colors"
                        >
                          <MessageCircle className="w-5 h-5" />
                          <span className="text-sm font-medium">{post.commentCount} Comments</span>
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSharePost({
                              url: `${shareUrl}/${post.id}`,
                              title: post.content.slice(0, 100),
                            });
                          }}
                          className="flex items-center gap-1.5 text-gray-500 hover:text-primary-600 transition-colors"
                        >
                          <Share2 className="w-5 h-5" />
                          <span className="text-sm font-medium">Share</span>
                        </button>
                      </div>
                      {expandedId === post.id && expandedPost?.id === post.id && (
                        <ExpandedPostContent
                          post={expandedPost}
                          onVote={(v) => handleVote(post.id, v)}
                          onComment={(c) => handleComment(post.id, c)}
                          onReply={(pid, c) => handleReply(post.id, pid, c)}
                          onVoteComment={handleVoteComment}
                        />
                      )}
                      {expandedId === post.id && !expandedPost && (
                        <div className="mt-4 flex justify-center py-4">
                          <Loader2 className="w-6 h-6 text-primary-500 animate-spin" />
                        </div>
                      )}
                      {expandedId !== post.id && (
                        <button
                          onClick={() => handleExpand(post)}
                          className="mt-3 flex items-center gap-2 text-primary-600 hover:text-primary-500 font-medium text-sm"
                        >
                          Read more <ChevronDown className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Sidebar */}
          <aside className="lg:w-80 flex-shrink-0 space-y-6">
            <div className="rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50/90 to-orange-50/70 shadow-sm p-4">
              <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <span className="w-1 h-5 rounded-full bg-amber-500" />
                <TrendingUp className="w-4 h-4 text-amber-600" />
                Trending
              </h3>
              <ul className="space-y-2">
                {trendingPosts.slice(0, 5).map((p) => (
                  <li key={p.id}>
                    <Link
                      href={`/dashboard/community/${p.id}`}
                      className="block p-2.5 rounded-xl hover:bg-amber-100/60 transition-colors"
                    >
                      <p className="text-sm text-gray-700 line-clamp-2">{p.content}</p>
                      <span className="text-xs text-amber-700/80 mt-1">{p.upvotes} support · {formatTimeAgo(p.createdAt)}</span>
                    </Link>
                  </li>
                ))}
                {trendingPosts.length === 0 && <li className="text-sm text-gray-500 py-2">No trending posts yet</li>}
              </ul>
            </div>
            <div className="rounded-2xl border border-sky-200 bg-gradient-to-br from-sky-50/90 to-blue-50/70 shadow-sm p-4">
              <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <span className="w-1 h-5 rounded-full bg-sky-500" />
                Latest
              </h3>
              <ul className="space-y-2">
                {latestPosts.slice(0, 5).map((p) => (
                  <li key={p.id}>
                    <Link
                      href={`/dashboard/community/${p.id}`}
                      className="block p-2.5 rounded-xl hover:bg-sky-100/60 transition-colors"
                    >
                      <p className="text-sm text-gray-700 line-clamp-2">{p.content}</p>
                      <span className="text-xs text-sky-700/80 mt-1">{formatTimeAgo(p.createdAt)}</span>
                    </Link>
                  </li>
                ))}
                {latestPosts.length === 0 && <li className="text-sm text-gray-500 py-2">No posts yet</li>}
              </ul>
            </div>
            <div className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50/90 to-teal-50/60 shadow-sm p-4">
              <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <span className="w-1 h-5 rounded-full bg-emerald-500" />
                Community Rules
              </h3>
              <ul className="space-y-2 text-sm text-gray-600">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
                  Be kind and respectful to everyone.
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
                  Keep posts anonymous to protect privacy.
                </li>
                <li className="flex items-start gap-2">
                  <XCircle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
                  No hate speech or bullying allowed.
                </li>
              </ul>
              <Link href="/terms" className="mt-4 flex items-center justify-center gap-2 bg-primary-600 hover:bg-primary-500 text-white font-medium py-2.5 rounded-xl text-sm transition-colors">
                Read Full Guidelines <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
          </aside>
        </div>
      </div>

      {sharePost && (
        <ShareModal
          url={sharePost.url}
          title={sharePost.title}
          onClose={() => setSharePost(null)}
        />
      )}

      {editPost && (
        <EditPostModal
          post={{ id: editPost.id, content: editPost.content }}
          onClose={() => setEditPost(null)}
          onSave={(content) => handleEditSave(editPost.id, content)}
        />
      )}

      {deletePostId && (
        <DeletePostModal
          onClose={() => setDeletePostId(null)}
          onConfirm={() => handleDeletePost(deletePostId)}
        />
      )}
    </div>
  );
}
