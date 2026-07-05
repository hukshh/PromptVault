import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import useAuth from '../hooks/useAuth';
import { useToast } from '../context/ToastContext';
import PageHeader from '../components/PageHeader';
import Card from '../components/Card';
import Spinner from '../components/Spinner';
import Button from '../components/Button';
import ConfirmDialog from '../components/ConfirmDialog';
import { Copy, Heart, Bookmark, MessageSquare, Trash2, Calendar, Folder, ArrowLeft } from 'lucide-react';

export default function PromptDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToast } = useToast();

  // Core States
  const [prompt, setPrompt] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Social Toggle States
  const [liked, setLiked] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);
  const [likesCount, setLikesCount] = useState(0);

  // New Comment Input
  const [commentText, setCommentText] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);

  // Confirm delete comment modal states
  const [commentToDelete, setCommentToDelete] = useState(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [deletingComment, setDeletingComment] = useState(false);

  useEffect(() => {
    const loadPromptDetails = async () => {
      setLoading(true);
      setError(null);
      try {
        const [promptRes, commentRes] = await Promise.all([
          axios.get(`/api/prompts/${id}`),
          axios.get(`/api/prompts/${id}/comments`)
        ]);

        if (promptRes.data.success) {
          const p = promptRes.data.data.prompt;
          setPrompt(p);
          setLikesCount(p._count?.likes || 0);

          // If logged in, check if user has liked/bookmarked this prompt
          if (user) {
            const hasLiked = p.likes?.some((l) => l.userId === user.id);
            const hasBookmarked = p.bookmarks?.some((b) => b.userId === user.id);
            setLiked(!!hasLiked);
            setBookmarked(!!hasBookmarked);
          }
        }

        if (commentRes.data.success) {
          setComments(commentRes.data.data.comments);
        }
      } catch (err) {
        setError(err.response?.data?.message || err.message || 'Failed to load details.');
      } finally {
        setLoading(false);
      }
    };

    loadPromptDetails();
  }, [id, user]);

  const handleCopyPrompt = () => {
    if (!prompt) return;
    navigator.clipboard.writeText(prompt.content);
    addToast('Prompt copied to clipboard!', 'success');
  };

  const handleLikeToggle = async () => {
    if (!user) {
      addToast('Please login to like prompts.', 'error');
      navigate('/login');
      return;
    }

    try {
      const res = await axios.post(`/api/prompts/${id}/like`);
      if (res.data.success) {
        const isLikedNow = res.data.data.liked;
        setLiked(isLikedNow);
        setLikesCount((prev) => (isLikedNow ? prev + 1 : prev - 1));
        addToast(res.data.message, 'success');
      }
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to toggle like', 'error');
    }
  };

  const handleBookmarkToggle = async () => {
    if (!user) {
      addToast('Please login to bookmark prompts.', 'error');
      navigate('/login');
      return;
    }

    try {
      const res = await axios.post(`/api/prompts/${id}/bookmark`);
      if (res.data.success) {
        setBookmarked(res.data.data.bookmarked);
        addToast(res.data.message, 'success');
      }
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to toggle bookmark', 'error');
    }
  };

  const handlePostComment = async (e) => {
    e.preventDefault();
    if (!user) {
      addToast('Please login to post comments.', 'error');
      navigate('/login');
      return;
    }

    if (!commentText.trim()) {
      addToast('Comment text cannot be empty.', 'error');
      return;
    }

    setSubmittingComment(true);
    try {
      const res = await axios.post(`/api/prompts/${id}/comments`, { comment: commentText.trim() });
      if (res.data.success) {
        setComments((prev) => [res.data.data.comment, ...prev]);
        setCommentText('');
        addToast('Comment added successfully!', 'success');
      }
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to add comment', 'error');
    } finally {
      setSubmittingComment(false);
    }
  };

  const openDeleteDialog = (commentId) => {
    setCommentToDelete(commentId);
    setDeleteConfirmOpen(true);
  };

  const handleDeleteComment = async () => {
    if (!commentToDelete) return;
    setDeletingComment(true);
    try {
      const res = await axios.delete(`/api/comments/${commentToDelete}`);
      if (res.data.success) {
        setComments((prev) => prev.filter((c) => c.id !== commentToDelete));
        addToast('Comment deleted successfully.', 'success');
      }
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to delete comment', 'error');
    } finally {
      setDeletingComment(false);
      setDeleteConfirmOpen(false);
      setCommentToDelete(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[300px]">
        <Spinner size="lg" />
      </div>
    );
  }

  if (error || !prompt) {
    return (
      <div className="space-y-4">
        <Button variant="secondary" size="sm" onClick={() => navigate('/marketplace')}>
          <ArrowLeft className="w-4 h-4 mr-2" /> Back
        </Button>
        <div className="p-4 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm rounded-xl text-center">
          {error || 'Prompt not found.'}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      
      {/* Page Navigation */}
      <div className="flex items-center justify-between">
        <Button variant="secondary" size="sm" onClick={() => navigate(-1)}>
          <ArrowLeft className="w-4 h-4 mr-2" /> Back
        </Button>
        {user && user.id === prompt.userId && (
          <Button variant="primary" size="sm" onClick={() => navigate(`/edit-prompt/${prompt.id}`)}>
            Edit Prompt
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Side: Metadata and Prompt Card */}
        <div className="lg:col-span-2 space-y-6">
          
          <Card className="p-6 space-y-6 border-dark-border/80">
            {/* Headers */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="inline-block text-[10px] uppercase font-bold tracking-wider text-brand-400 bg-brand-500/10 px-2.5 py-1 rounded-lg">
                  {prompt.category?.name}
                </span>
                <span className="flex items-center gap-1.5 text-xs text-dark-muted font-medium">
                  <Calendar className="w-4 h-4" /> {new Date(prompt.createdAt).toLocaleDateString()}
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white leading-tight">
                {prompt.title}
              </h1>
              <p className="text-sm text-dark-muted leading-relaxed">
                {prompt.description}
              </p>
            </div>

            {/* Code Block Content */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-gray-300 uppercase tracking-wider">Prompt Content</span>
                <button
                  onClick={handleCopyPrompt}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border border-dark-border bg-dark-bg/60 hover:bg-dark-border/40 text-brand-400 hover:text-brand-300 rounded-lg transition"
                >
                  <Copy className="w-3.5 h-3.5" /> Copy Prompt
                </button>
              </div>
              <pre className="p-4 bg-dark-bg border border-dark-border text-gray-200 text-xs sm:text-sm font-mono rounded-xl overflow-x-auto whitespace-pre-wrap leading-relaxed shadow-inner select-all">
                {prompt.content}
              </pre>
            </div>

            {/* Interaction Row (Likes, Save) */}
            <div className="flex items-center gap-4 pt-4 border-t border-dark-border/80">
              <button
                onClick={handleLikeToggle}
                className={`flex items-center gap-1.5 px-4 py-2 text-xs font-bold border rounded-xl transition ${
                  liked
                    ? 'bg-rose-500/10 border-rose-500/30 text-rose-400'
                    : 'bg-dark-bg border-dark-border text-dark-muted hover:text-gray-200'
                }`}
              >
                <Heart className={`w-4 h-4 ${liked ? 'fill-current' : ''}`} /> {likesCount} Likes
              </button>

              <button
                onClick={handleBookmarkToggle}
                className={`flex items-center gap-1.5 px-4 py-2 text-xs font-bold border rounded-xl transition ${
                  bookmarked
                    ? 'bg-brand-500/10 border-brand-500/30 text-brand-400'
                    : 'bg-dark-bg border-dark-border text-dark-muted hover:text-gray-200'
                }`}
              >
                <Bookmark className={`w-4 h-4 ${bookmarked ? 'fill-current' : ''}`} /> {bookmarked ? 'Saved' : 'Save'}
              </button>
            </div>

          </Card>

          {/* Comments Section */}
          <div className="space-y-6">
            <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-brand-400" /> Discussion ({comments.length})
            </h2>

            {/* Comment Form */}
            <form onSubmit={handlePostComment} className="flex gap-2">
              <input
                type="text"
                placeholder={user ? "Write a comment..." : "Log in to join the discussion."}
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                disabled={!user || submittingComment}
                className="flex-1 px-4 py-3 bg-dark-card border border-dark-border text-xs sm:text-sm text-gray-100 rounded-xl focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10 placeholder-dark-muted"
              />
              <Button type="submit" size="sm" loading={submittingComment} disabled={!user || !commentText.trim()}>
                Post
              </Button>
            </form>

            {/* Comments list thread */}
            <div className="space-y-4">
              {comments.length > 0 ? (
                comments.map((comment) => (
                  <div
                    key={comment.id}
                    className="flex gap-3 p-4 bg-dark-card border border-dark-border/60 rounded-2xl relative group hover:border-dark-border transition duration-200"
                  >
                    <div className="w-8 h-8 rounded-full bg-brand-600 flex items-center justify-center text-xs font-bold text-white uppercase shrink-0 mt-0.5">
                      {comment.user?.name.charAt(0)}
                    </div>
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-gray-200">{comment.user?.name}</span>
                        <span className="text-[10px] text-dark-muted">
                          {new Date(comment.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-dark-muted leading-relaxed whitespace-pre-wrap">{comment.comment}</p>
                    </div>
                    {user && user.id === comment.userId && (
                      <button
                        onClick={() => openDeleteDialog(comment.id)}
                        className="absolute right-4 top-4 p-1 text-dark-muted hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition"
                        title="Delete Comment"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))
              ) : (
                <div className="p-8 text-center bg-dark-card/50 border border-dark-border/40 rounded-2xl">
                  <p className="text-xs text-dark-muted">No comments posted yet. Start the discussion!</p>
                </div>
              )}
            </div>

          </div>

        </div>

        {/* Right Side: Creator Metadata Sidebar Card */}
        <div className="lg:col-span-1 space-y-6">
          <Card className="p-5 space-y-6 border-dark-border/80">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-gray-300 pb-3 border-b border-dark-border">
              Prompt Metadata
            </h3>

            {/* Author */}
            <div className="space-y-2">
              <span className="text-[10px] uppercase font-bold tracking-wider text-dark-muted">Creator</span>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-brand-600 flex items-center justify-center text-sm font-bold text-white uppercase">
                  {prompt.user?.name.charAt(0)}
                </div>
                <div>
                  <h4 className="text-sm font-bold text-gray-200">{prompt.user?.name}</h4>
                  <p className="text-[10px] text-dark-muted max-w-[150px] truncate">{prompt.user?.email}</p>
                </div>
              </div>
              {prompt.user?.bio && (
                <p className="text-[11px] text-dark-muted italic bg-dark-bg/60 border border-dark-border/60 p-2.5 rounded-lg leading-relaxed mt-2">
                  "{prompt.user?.bio}"
                </p>
              )}
            </div>

            {/* Tag cloud details */}
            {prompt.promptTags && prompt.promptTags.length > 0 && (
              <div className="space-y-2 pt-3 border-t border-dark-border">
                <span className="text-[10px] uppercase font-bold tracking-wider text-dark-muted">Tags</span>
                <div className="flex flex-wrap gap-1.5">
                  {prompt.promptTags.map((pt) => (
                    <span
                      key={pt.id}
                      className="text-[10px] font-semibold bg-dark-bg border border-dark-border text-gray-200 px-2.5 py-1 rounded-lg"
                    >
                      #{pt.tag?.name}
                    </span>
                  ))}
                </div>
              </div>
            )}

          </Card>
        </div>

      </div>

      {/* Confirmation Dialog overlay for deleting comments */}
      <ConfirmDialog
        isOpen={deleteConfirmOpen}
        onClose={() => setDeleteConfirmOpen(false)}
        onConfirm={handleDeleteComment}
        loading={deletingComment}
        title="Confirm Comment Deletion"
        message="Are you sure you want to permanently delete this comment? This action cannot be undone."
      />

    </div>
  );
}
