'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter, useParams } from 'next/navigation';
import {
  ArrowLeft,
  Heart,
  MessageCircle,
  Share2,
  Send,
  Loader2,
  Pencil,
  Trash2,
  Reply,
  ThumbsUp,
  TrendingUp,
  MoreVertical,
} from 'lucide-react';
import { forumApi, type ForumPost } from '@/lib/api';
import { ShareModal } from '../components/ShareModal';
import { EditPostModal } from '../components/EditPostModal';
import { DeletePostModal } from '../components/DeletePostModal';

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

const MY_POSTS_KEY = 'femental_my_posts';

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

function getMyPosts(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = sessionStorage.getItem(MY_POSTS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function addMyPost(id: string) {
  if (typeof window === 'undefined') return;
  const ids = getMyPosts();
  if (!ids.includes(id)) {
    ids.push(id);
    sessionStorage.setItem(MY_POSTS_KEY, JSON.stringify(ids));
  }
}

function removeMyPost(id: string) {
  if (typeof window === 'undefined') return;
  const ids = getMyPosts().filter((x) => x !== id);
  sessionStorage.setItem(MY_POSTS_KEY, JSON.stringify(ids));
}

const MY_COMMENTS_KEY = 'femental_my_comments';

function getMyComments(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = sessionStorage.getItem(MY_COMMENTS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function addMyComment(id: string) {
  if (typeof window === 'undefined') return;
  const ids = getMyComments();
  if (!ids.includes(id)) {
    ids.push(id);
    sessionStorage.setItem(MY_COMMENTS_KEY, JSON.stringify(ids));
  }
}

function removeMyComment(id: string) {
  if (typeof window === 'undefined') return;
  const ids = getMyComments().filter((x) => x !== id);
  sessionStorage.setItem(MY_COMMENTS_KEY, JSON.stringify(ids));
}

export default function PostDetailPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;
  const [post, setPost] = useState<ForumPost | null>(null);
  const [loading, setLoading] = useState(true);
  const [commentContent, setCommentContent] = useState('');
  const [postingComment, setPostingComment] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [editCommentContent, setEditCommentContent] = useState('');
  const [replyingToId, setReplyingToId] = useState<string | null>(null);
  const [replyContent, setReplyContent] = useState('');
  const [postingReply, setPostingReply] = useState(false);
  const [error, setError] = useState('');
  const [latestPosts, setLatestPosts] = useState<ForumPost[]>([]);
  const [trendingPosts, setTrendingPosts] = useState<ForumPost[]>([]);
  const [shareOpen, setShareOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const isMyPost = typeof window !== 'undefined' && getMyPosts().includes(id);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  /** Build nested comment tree from flat list */
  const commentTree = (() => {
    const list = post?.comments || [];
    const byId = new Map<string, (typeof list)[0] & { replies: (typeof list)[0][] }>();
    list.forEach((c) => byId.set(c.id, { ...c, replies: [] }));
    const roots: typeof list = [];
    list.forEach((c) => {
      const node = byId.get(c.id)!;
      if (!c.parentCommentId) {
        roots.push(node);
      } else {
        const parent = byId.get(c.parentCommentId);
        if (parent) (parent as { replies: typeof list }).replies.push(node);
        else roots.push(node);
      }
    });
    return roots;
  })();

  const loadPost = async () => {
    setLoading(true);
    try {
      const res = await forumApi.getPost(id);
      if (res.success) {
        setPost(res.data);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Post not found');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) loadPost();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    const loadSidebar = async () => {
      try {
        const [latestRes, trendingRes] = await Promise.all([
          forumApi.getPosts({ page: 1, limit: 5, sort: 'latest' }),
          forumApi.getPosts({ page: 1, limit: 5, sort: 'trending' }),
        ]);
        if (latestRes.success) setLatestPosts(latestRes.data);
        if (trendingRes.success) setTrendingPosts(trendingRes.data);
      } catch {
        // ignore
      }
    };
    loadSidebar();
  }, []);

  const handleVote = async (vote: 'up' | 'down') => {
    if (!post) return;
    try {
      const res = await forumApi.votePost(post.id, vote);
      if (res.success) setPost((p) => (p ? { ...p, upvotes: res.data.upvotes, downvotes: res.data.downvotes, userVoted: res.data.userVoted } : null));
    } catch {
      // ignore
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentContent.trim() || !post) return;
    setPostingComment(true);
    setError('');
    try {
      const res = await forumApi.addComment(post.id, { content: commentContent.trim() });
      if (res.success) {
        addMyComment(res.data.id);
        setCommentContent('');
        setPost((p) =>
          p
            ? {
                ...p,
                commentCount: p.commentCount + 1,
                comments: [...(p.comments || []), res.data],
              }
            : null
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add comment');
    } finally {
      setPostingComment(false);
    }
  };

  const handleAddReply = async (parentCommentId: string) => {
    if (!replyContent.trim() || !post) return;
    setPostingReply(true);
    setError('');
    try {
      const res = await forumApi.addComment(post.id, {
        content: replyContent.trim(),
        parentCommentId,
      });
      if (res.success) {
        addMyComment(res.data.id);
        setReplyContent('');
        setReplyingToId(null);
        setPost((p) =>
          p
            ? {
                ...p,
                commentCount: p.commentCount + 1,
                comments: [...(p.comments || []), res.data],
              }
            : null
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add reply');
    } finally {
      setPostingReply(false);
    }
  };

  const handleVoteComment = async (commentId: string, vote: 'up' | 'down') => {
    if (!post) return;
    try {
      const res = await forumApi.voteComment(commentId, vote);
      if (res.success) {
        setPost((p) =>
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

  const handleEditSave = async (content: string) => {
    if (!post) return;
    try {
      const res = await forumApi.updatePost(post.id, { content: content.trim() });
      if (res.success) {
        setPost(res.data);
        setEditModalOpen(false);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update');
      throw err;
    }
  };

  const handleDeletePost = async () => {
    if (!post) return;
    setDeleting(true);
    try {
      await forumApi.deletePost(post.id);
      removeMyPost(post.id);
      setDeleteModalOpen(false);
      router.push('/dashboard/community');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete');
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#ebe8f2] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-primary-500 animate-spin" />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen bg-[#ebe8f2] p-6">
        <Link href="/dashboard/community" className="inline-flex items-center gap-2 text-primary-600 hover:text-primary-500 mb-4">
          <ArrowLeft className="w-4 h-4" /> Back to Community
        </Link>
        <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
          <p className="text-gray-600">{error || 'Post not found'}</p>
        </div>
      </div>
    );
  }

  const shareUrl = typeof window !== 'undefined' ? `${window.location.origin}/dashboard/community/${id}` : '';

  return (
    <div className="min-h-screen bg-[#f5f3f7]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col lg:flex-row gap-6">
          <div className="flex-1 min-w-0 max-w-3xl">
        <Link
          href="/dashboard/community"
          className="inline-flex items-center gap-2 text-primary-600 hover:text-primary-500 mb-6 font-medium"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Community
        </Link>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-100 text-red-700 text-sm">
            {error}
          </div>
        )}

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="p-4 sm:p-6">
            <div className="flex items-start gap-3">
              <AvatarPlaceholder name={post.anonymousId} />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 min-w-0">
                    <span className="font-semibold text-gray-900">{post.anonymousId}</span>
                    <span className="text-gray-400 text-sm">{formatTimeAgo(post.createdAt)}</span>
                    <span className="text-primary-600 text-xs font-medium">
                      {CATEGORY_LABELS[post.category] || post.category}
                    </span>
                  </div>
                  {isMyPost && (
                    <div className="relative shrink-0" ref={menuRef}>
                      <button
                        onClick={() => setMenuOpen(!menuOpen)}
                        className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 hover:text-gray-700 transition-colors"
                        aria-label="More options"
                      >
                        <MoreVertical className="w-5 h-5" />
                      </button>
                      {menuOpen && (
                        <div className="absolute right-0 top-full mt-1 py-1 w-40 bg-white rounded-xl shadow-lg border border-gray-200 z-10">
                          <button
                            onClick={() => { setMenuOpen(false); setEditModalOpen(true); }}
                            className="flex items-center gap-2 w-full px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50"
                          >
                            <Pencil className="w-4 h-4" />
                            Edit
                          </button>
                          <button
                            onClick={() => { setMenuOpen(false); setDeleteModalOpen(true); }}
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
                <>
                  <p className="mt-2 text-gray-700 whitespace-pre-wrap">{post.content}</p>
                    {post.mediaUrls && post.mediaUrls.length > 0 && (
                      <div className={`mt-3 ${post.mediaUrls.length === 1 ? '' : 'grid gap-2 ' + (post.mediaUrls.length === 2 ? 'grid-cols-2' : 'grid-cols-3')}`}>
                        {post.mediaUrls.map((url) => (
                          <div key={url} className={`rounded-xl overflow-hidden bg-gray-100 ${post.mediaUrls!.length === 1 ? 'max-w-md' : 'aspect-square'}`}>
                            {url.match(/\.(mp4|webm|ogg|mov)$/i) ? (
                              <video src={url} className="w-full h-full object-cover max-h-72" controls />
                            ) : (
                              /* eslint-disable-next-line @next/next/no-img-element */
                              <img src={url} alt="Post media" className="w-full h-full object-cover max-h-72" />
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                </>
                <div className="flex items-center gap-6 mt-4">
                  <button
                    onClick={() => handleVote('up')}
                    className={`flex items-center gap-1.5 transition-colors ${
                      post.userVoted === 'up' ? 'text-red-500' : 'text-gray-600 hover:text-red-500'
                    }`}
                  >
                    <Heart className={`w-5 h-5 ${post.userVoted === 'up' ? 'fill-current' : ''}`} />
                    <span className="text-sm font-medium">{post.upvotes} Support</span>
                  </button>
                  <span className="flex items-center gap-1.5 text-gray-600">
                    <MessageCircle className="w-5 h-5" />
                    <span className="text-sm font-medium">{post.commentCount} Comments</span>
                  </span>
                  <button
                    onClick={() => setShareOpen(true)}
                    className="flex items-center gap-1.5 text-gray-600 hover:text-primary-600 transition-colors"
                  >
                    <Share2 className="w-5 h-5" />
                    <span className="text-sm font-medium">Share</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Comments */}
        <div className="mt-6">
          <h3 className="font-semibold text-gray-900 mb-4">Comments</h3>

          <form onSubmit={handleAddComment} className="mb-6">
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
                disabled={postingComment || !commentContent.trim() || post.isLocked}
                className="flex items-center justify-center gap-2 bg-primary-600 hover:bg-primary-500 disabled:opacity-50 text-white font-medium px-5 py-3 rounded-xl shrink-0"
              >
                {postingComment ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                Comment
              </button>
            </div>
          </form>

          <div className="space-y-4">
            {commentTree.map((c) => {
              const node = c as typeof c & { replies: (typeof post.comments) };
              const isMyComment = typeof window !== 'undefined' && getMyComments().includes(c.id);
              const isEditing = editingCommentId === c.id;
              const isReplying = replyingToId === c.id;
              return (
                <div key={c.id} className="space-y-2">
                  <div className="bg-white rounded-lg border border-gray-200 p-4 flex gap-3">
                    <AvatarPlaceholder name={c.anonymousId} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-gray-900 text-sm">{c.anonymousId}</span>
                        <span className="text-gray-400 text-xs">{formatTimeAgo(c.createdAt)}</span>
                      </div>
                      {isEditing ? (
                        <div className="mt-2">
                          <textarea
                            value={editCommentContent}
                            onChange={(e) => setEditCommentContent(e.target.value)}
                            rows={2}
                            className="w-full px-3 py-2 rounded border border-gray-200 text-sm"
                          />
                          <div className="flex gap-2 mt-2">
                            <button
                              onClick={async () => {
                                try {
                                  const res = await forumApi.updateComment(c.id, { content: editCommentContent.trim() });
                                  if (res.success) {
                                    setPost((p) =>
                                      p
                                        ? {
                                            ...p,
                                            comments: (p.comments || []).map((x) =>
                                              x.id === c.id ? { ...x, content: res.data.content } : x
                                            ),
                                          }
                                        : null
                                    );
                                    setEditingCommentId(null);
                                  }
                                } catch {
                                  // ignore
                                }
                              }}
                              className="text-xs text-primary-600 font-medium"
                            >
                              Save
                            </button>
                            <button
                              onClick={() => setEditingCommentId(null)}
                              className="text-xs text-gray-500"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <p className="mt-1 text-gray-700 text-sm">{c.content}</p>
                          <div className="flex items-center gap-4 mt-2 flex-wrap">
                            <button
                              onClick={() => handleVoteComment(c.id, 'up')}
                              className="flex items-center gap-1 text-gray-500 hover:text-primary-600 text-xs"
                            >
                              <ThumbsUp className="w-3.5 h-3.5" />
                              <span>{c.upvotes}</span>
                            </button>
                            {!post.isLocked && (
                              <button
                                onClick={() => setReplyingToId(isReplying ? null : c.id)}
                                className="flex items-center gap-1 text-gray-500 hover:text-primary-600 text-xs"
                              >
                                <Reply className="w-3.5 h-3.5" />
                                Reply
                              </button>
                            )}
                            {isMyComment && (
                              <>
                                <button
                                  onClick={() => {
                                    setEditingCommentId(c.id);
                                    setEditCommentContent(c.content);
                                  }}
                                  className="text-xs text-gray-500 hover:text-primary-600"
                                >
                                  Edit
                                </button>
                                <button
                                  onClick={async () => {
                                    if (!confirm('Delete this reply?')) return;
                                    try {
                                      await forumApi.deleteComment(c.id);
                                      removeMyComment(c.id);
                                      setPost((p) =>
                                        p
                                          ? {
                                              ...p,
                                              commentCount: Math.max(0, p.commentCount - 1),
                                              comments: (p.comments || []).filter((x) => x.id !== c.id),
                                            }
                                          : null
                                      );
                                    } catch {
                                      // ignore
                                    }
                                  }}
                                  className="text-xs text-gray-500 hover:text-red-600"
                                >
                                  Delete
                                </button>
                              </>
                            )}
                          </div>
                        </>
                      )}
                      {isReplying && !post.isLocked && (
                        <div className="mt-3 flex gap-2 items-end">
                          <textarea
                            value={replyContent}
                            onChange={(e) => setReplyContent(e.target.value)}
                            placeholder="Write a reply..."
                            rows={2}
                            className="flex-1 px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                          />
                          <div className="flex gap-2 shrink-0">
                            <button
                              onClick={() => handleAddReply(c.id)}
                              disabled={postingReply || !replyContent.trim()}
                              className="px-3 py-2 bg-primary-600 text-white rounded-lg text-xs font-medium disabled:opacity-50"
                            >
                              {postingReply ? <Loader2 className="w-3 h-3 animate-spin" /> : 'Send'}
                            </button>
                            <button
                              onClick={() => { setReplyingToId(null); setReplyContent(''); }}
                              className="px-3 py-2 text-gray-500 text-xs rounded-lg hover:bg-gray-100"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                  {/* Nested replies */}
                  {node.replies && node.replies.length > 0 && (
                    <div className="ml-8 pl-4 border-l-2 border-gray-100 space-y-2">
                      {(node.replies ?? []).map((r) => {
                        const isMyR = typeof window !== 'undefined' && getMyComments().includes(r.id);
                        const isEditR = editingCommentId === r.id;
                        const isReplyR = replyingToId === r.id;
                        return (
                          <div key={r.id} className="bg-gray-50 rounded-lg p-3 flex gap-2">
                            <AvatarPlaceholder name={r.anonymousId} />
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="font-semibold text-gray-900 text-sm">{r.anonymousId}</span>
                                <span className="text-gray-400 text-xs">{formatTimeAgo(r.createdAt)}</span>
                              </div>
                              {isEditR ? (
                                <div className="mt-1">
                                  <textarea
                                    value={editCommentContent}
                                    onChange={(e) => setEditCommentContent(e.target.value)}
                                    rows={2}
                                    className="w-full px-2 py-1 rounded border text-sm"
                                  />
                                  <div className="flex gap-2 mt-1">
                                    <button
                                      onClick={async () => {
                                        try {
                                          const res = await forumApi.updateComment(r.id, { content: editCommentContent.trim() });
                                          if (res.success) {
                                            setPost((p) =>
                                              p ? { ...p, comments: (p.comments || []).map((x) => (x.id === r.id ? { ...x, content: res.data.content } : x)) } : null
                                            );
                                            setEditingCommentId(null);
                                          }
                                        } catch { /* ignore */ }
                                      }}
                                      className="text-xs text-primary-600"
                                    >
                                      Save
                                    </button>
                                    <button onClick={() => setEditingCommentId(null)} className="text-xs text-gray-500">Cancel</button>
                                  </div>
                                </div>
                              ) : (
                                <>
                                  <p className="mt-0.5 text-gray-700 text-sm">{r.content}</p>
                                  <div className="flex items-center gap-3 mt-1">
                                    <button
                                      onClick={() => handleVoteComment(r.id, 'up')}
                                      className="flex items-center gap-1 text-gray-500 hover:text-primary-600 text-xs"
                                    >
                                      <ThumbsUp className="w-3 h-3" />
                                      <span>{r.upvotes}</span>
                                    </button>
                                    {!post.isLocked && (
                                      <button
                                        onClick={() => setReplyingToId(isReplyR ? null : r.id)}
                                        className="text-xs text-gray-500 hover:text-primary-600"
                                      >
                                        Reply
                                      </button>
                                    )}
                                    {isMyR && (
                                      <>
                                        <button onClick={() => { setEditingCommentId(r.id); setEditCommentContent(r.content); }} className="text-xs text-gray-500">Edit</button>
                                        <button
                                          onClick={async () => {
                                            if (!confirm('Delete?')) return;
                                            try {
                                              await forumApi.deleteComment(r.id);
                                              removeMyComment(r.id);
                                              setPost((p) =>
                                                p
                                                  ? {
                                                      ...p,
                                                      commentCount: Math.max(0, p.commentCount - 1),
                                                      comments: (p.comments || []).filter((x) => x.id !== r.id),
                                                    }
                                                  : null
                                              );
                                            } catch { /* ignore */ }
                                          }}
                                          className="text-xs text-red-500"
                                        >
                                          Delete
                                        </button>
                                      </>
                                    )}
                                  </div>
                                  {isReplyR && !post.isLocked && (
                                    <div className="mt-2 flex gap-2 items-end">
                                      <textarea
                                        value={replyContent}
                                        onChange={(e) => setReplyContent(e.target.value)}
                                        placeholder="Write a reply..."
                                        rows={2}
                                        className="flex-1 px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                                      />
                                      <button
                                        onClick={() => handleAddReply(r.id)}
                                        disabled={postingReply || !replyContent.trim()}
                                        className="px-3 py-2 bg-primary-600 text-white rounded-lg text-xs font-medium disabled:opacity-50 shrink-0"
                                      >
                                        {postingReply ? <Loader2 className="w-3 h-3 animate-spin" /> : 'Send'}
                                      </button>
                                      <button onClick={() => { setReplyingToId(null); setReplyContent(''); }} className="px-3 py-2 text-gray-500 text-xs rounded-lg hover:bg-gray-100 shrink-0">Cancel</button>
                                    </div>
                                  )}
                                </>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
          </div>

          {/* Sidebar - Latest & Trending */}
          <aside className="lg:w-80 flex-shrink-0 space-y-6">
            <div className="rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50/90 to-orange-50/70 shadow-sm p-4">
              <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <span className="w-1 h-5 rounded-full bg-amber-500" />
                <TrendingUp className="w-4 h-4 text-amber-600" />
                Trending
              </h3>
              <ul className="space-y-2">
                {trendingPosts.filter((p) => p.id !== id).slice(0, 5).map((p) => (
                  <li key={p.id}>
                    <Link href={`/dashboard/community/${p.id}`} className="block p-2.5 rounded-xl hover:bg-amber-100/60 transition-colors">
                      <p className="text-sm text-gray-700 line-clamp-2">{p.content}</p>
                      <span className="text-xs text-amber-700/80 mt-1">{p.upvotes} support · {formatTimeAgo(p.createdAt)}</span>
                    </Link>
                  </li>
                ))}
                {trendingPosts.length <= 1 && <li className="text-sm text-gray-500 py-2">No other trending posts</li>}
              </ul>
            </div>
            <div className="rounded-2xl border border-sky-200 bg-gradient-to-br from-sky-50/90 to-blue-50/70 shadow-sm p-4">
              <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <span className="w-1 h-5 rounded-full bg-sky-500" />
                Latest
              </h3>
              <ul className="space-y-2">
                {latestPosts.filter((p) => p.id !== id).slice(0, 5).map((p) => (
                  <li key={p.id}>
                    <Link href={`/dashboard/community/${p.id}`} className="block p-2.5 rounded-xl hover:bg-sky-100/60 transition-colors">
                      <p className="text-sm text-gray-700 line-clamp-2">{p.content}</p>
                      <span className="text-xs text-sky-700/80 mt-1">{formatTimeAgo(p.createdAt)}</span>
                    </Link>
                  </li>
                ))}
                {latestPosts.length <= 1 && <li className="text-sm text-gray-500 py-2">No other posts</li>}
              </ul>
            </div>
          </aside>
        </div>
      </div>

      {shareOpen && (
        <ShareModal
          url={shareUrl}
          title={post.content.slice(0, 100)}
          onClose={() => setShareOpen(false)}
        />
      )}

      {editModalOpen && post && (
        <EditPostModal
          post={{ id: post.id, content: post.content }}
          onClose={() => setEditModalOpen(false)}
          onSave={handleEditSave}
        />
      )}

      {deleteModalOpen && (
        <DeletePostModal
          onClose={() => setDeleteModalOpen(false)}
          onConfirm={handleDeletePost}
        />
      )}
    </div>
  );
}
