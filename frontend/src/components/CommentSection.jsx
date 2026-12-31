import React, { useState, useEffect, useContext, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { commentApi } from '../api/commentApi';
import { formatDate } from '../utils/helpers';
import { MessageSquare, Send, User, Trash2, Loader2 } from 'lucide-react';
import { UserAvatar } from './UserAvatar';

export const CommentSection = ({ blogId, onCountChange }) => {
  const { user, isAuthenticated } = useContext(AuthContext);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState('');

  const loadComments = useCallback(async () => {
    if (!blogId) return;
    setLoading(true);
    setError('');
    try {
      const data = await commentApi.getComments(blogId);
      const list = Array.isArray(data) ? data : [];
      setComments(list);
      if (onCountChange) onCountChange(list.length);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load comments.');
    } finally {
      setLoading(false);
    }
  }, [blogId, onCountChange]);

  useEffect(() => {
    loadComments();
  }, [loadComments]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newComment.trim() || submitting) return;
    if (!isAuthenticated) {
      setError('Please log in to join the discussion.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const created = await commentApi.addComment(blogId, newComment.trim());
      setComments((prev) => {
        const next = [created, ...prev];
        if (onCountChange) onCountChange(next.length);
        return next;
      });
      setNewComment('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to post comment. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (commentId) => {
    if (!window.confirm('Delete this comment?')) return;
    setDeletingId(commentId);
    setError('');
    try {
      await commentApi.deleteComment(commentId);
      setComments((prev) => {
        const next = prev.filter((c) => c.id !== commentId);
        if (onCountChange) onCountChange(next.length);
        return next;
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete comment.');
    } finally {
      setDeletingId(null);
    }
  };

  const canDelete = (comment) =>
    isAuthenticated &&
    (user?.role === 'ROLE_ADMIN' ||
      (comment.authorUsername && comment.authorUsername === user?.username));

  return (
    <section id="comments" className="comments-section glass-panel">
      <div className="section-title-wrapper">
        <MessageSquare className="accent-icon" size={22} />
        <h3>Discussion ({comments.length})</h3>
      </div>

      {/* Add comment form */}
      <form onSubmit={handleSubmit} className="comment-form">
        <div className="form-avatar">
          {isAuthenticated ? (
            <UserAvatar
              src={user?.avatarUrl}
              name={user?.fullName || user?.username || 'Reader'}
              size={40}
              alt=""
            />
          ) : (
            <div className="avatar-placeholder"><User size={18} /></div>
          )}
        </div>
        <div className="form-input-group">
          <textarea
            className="input-field comment-textarea"
            rows="3"
            placeholder={isAuthenticated
              ? 'Share your technical insight...'
              : 'Log in to join the discussion...'}
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
          ></textarea>
          <button
            type="submit"
            className="btn btn-primary send-btn"
            disabled={!newComment.trim() || submitting}
          >
            {submitting ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
            <span>{submitting ? 'Posting...' : 'Post Comment'}</span>
          </button>
        </div>
      </form>

      {!isAuthenticated && (
        <p className="text-xs text-slate-500 mb-4">
          <Link to="/login" className="text-blue-600 font-semibold hover:underline">Log in</Link>{' '}
          or{' '}
          <Link to="/register" className="text-blue-600 font-semibold hover:underline">create an account</Link>{' '}
          to post or delete comments.
        </p>
      )}

      {error && (
        <div className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700">
          {error}
        </div>
      )}

      {/* Comments List */}
      {loading ? (
        <div className="py-8 flex items-center justify-center gap-2 text-sm text-slate-500">
          <Loader2 size={16} className="animate-spin" />
          <span>Loading discussion...</span>
        </div>
      ) : comments.length === 0 ? (
        <div className="py-8 text-center text-sm text-slate-500">
          No comments yet. Be the first to share your thoughts!
        </div>
      ) : (
        <div className="comments-list">
          {comments.map((comment) => {
            const isLiveAuthor = Boolean(
              user?.username && comment.authorUsername && comment.authorUsername === user.username
            );
            const commenterName = (isLiveAuthor
              ? (user.fullName || user.username)
              : (comment.authorName || comment.authorUsername)) || 'Reader';
            const commenterAvatar = isLiveAuthor ? user.avatarUrl : comment.authorAvatar;
            const commenterUsername = isLiveAuthor ? user.username : comment.authorUsername;
            const commenterLink = commenterUsername
              ? `/u/${encodeURIComponent(commenterUsername)}`
              : null;

            return (
              <div key={comment.id} className="comment-card glass-card">
                {commenterLink ? (
                  <Link
                    to={commenterLink}
                    className="comment-avatar-link"
                    aria-label={`View ${commenterName}'s profile`}
                  >
                    <UserAvatar src={commenterAvatar} name={commenterName} size={36} alt="" />
                  </Link>
                ) : (
                  <UserAvatar src={commenterAvatar} name={commenterName} size={36} alt="" />
                )}
                <div className="comment-body">
                  <div className="comment-meta">
                    {commenterLink ? (
                      <Link to={commenterLink} className="comment-author comment-author-link">
                        {commenterName}
                      </Link>
                    ) : (
                      <span className="comment-author">{commenterName}</span>
                    )}
                    <span className="comment-date">{formatDate(comment.createdAt)}</span>
                  </div>
                  <p className="comment-content">{comment.content}</p>
                </div>
                {canDelete(comment) && (
                  <button
                    type="button"
                    onClick={() => handleDelete(comment.id)}
                    disabled={deletingId === comment.id}
                    className="ml-auto p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition disabled:opacity-50"
                    title="Delete comment"
                    aria-label="Delete comment"
                  >
                    {deletingId === comment.id ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default CommentSection;
