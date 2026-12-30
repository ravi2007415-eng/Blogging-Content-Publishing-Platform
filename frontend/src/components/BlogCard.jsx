import React, { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, MessageSquare, Bookmark, Clock, Image as ImageIcon } from 'lucide-react';
import { formatDate, calculateReadTime } from '../utils/helpers';
import { AuthContext } from '../context/AuthContext';
import { blogApi } from '../api/blogApi';
import { bookmarkApi } from '../api/bookmarkApi';

export const BlogCard = ({ blog, onToggleLike, onToggleBookmark }) => {
  const { isAuthenticated } = useContext(AuthContext);
  const navigate = useNavigate();
  const [liked, setLiked] = useState(blog.isLiked || false);
  const [likesCount, setLikesCount] = useState(blog.likesCount || 0);
  const [bookmarked, setBookmarked] = useState(blog.isBookmarked || false);
  const [likePending, setLikePending] = useState(false);
  const [bookmarkPending, setBookmarkPending] = useState(false);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setLiked(blog.isLiked || false);
    setLikesCount(blog.likesCount || 0);
    setBookmarked(blog.isBookmarked || false);
  }, [blog.id, blog.isLiked, blog.isBookmarked, blog.likesCount]);

  const handleLikeClick = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (likePending) return;

    setLikePending(true);
    try {
      const res = await blogApi.toggleLike(blog.id);
      setLiked(Boolean(res.liked));
      setLikesCount(Number(res.totalLikes) || 0);
      if (onToggleLike) onToggleLike(blog.id, res);
    } catch (err) {
      console.error('Failed to toggle like:', err);
    } finally {
      setLikePending(false);
    }
  };

  const handleBookmarkClick = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (bookmarkPending) return;

    setBookmarkPending(true);
    try {
      const res = await bookmarkApi.toggleBookmark(blog.id);
      setBookmarked(Boolean(res.bookmarked));
      if (onToggleBookmark) onToggleBookmark(blog.id, res);
    } catch (err) {
      console.error('Failed to toggle bookmark:', err);
    } finally {
      setBookmarkPending(false);
    }
  };

  const imageUrl = blog.coverImageUrl || blog.coverImage;
  const hasImage = Boolean(imageUrl) && !imgError;
  const authorName = blog.author?.fullName || blog.author?.name || blog.author?.username || 'Keryx Editorial';
  const blogUrl = `/blog/${blog.slug || blog.id}`;
  const categoryLabel = blog.category
    ? `${blog.category.name}${blog.subCategoryName && blog.subCategoryName !== 'General' ? ` / ${blog.subCategoryName}` : ''}`
    : '';

  return (
    <article className="kx-story-card">
      <Link to={blogUrl} className="kx-story-media" tabIndex={-1} aria-hidden="true">
        {hasImage ? (
          <img
            src={imageUrl}
            alt=""
            className="kx-story-img"
            loading="lazy"
            onError={() => setImgError(true)}
          />
        ) : (
          <span className="kx-story-placeholder">
            <ImageIcon size={26} />
            <span>Keryx Story</span>
          </span>
        )}
        {categoryLabel && <span className="kx-story-cat">{categoryLabel}</span>}
      </Link>

      <div className="kx-story-body">
        <h3 className="kx-story-title">
          <Link to={blogUrl}>{blog.title}</Link>
        </h3>

        {blog.summary && <p className="kx-story-summary">{blog.summary}</p>}

        <div className="kx-story-meta">
          <div className="kx-story-author">
            <img
              src={blog.author?.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80'}
              alt=""
              className="kx-story-avatar"
              loading="lazy"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80';
              }}
            />
            <div className="kx-story-author-text">
              <span className="kx-story-author-name">{authorName}</span>
              <span className="kx-story-date">{formatDate(blog.createdAt)}</span>
            </div>
          </div>
          <span className="kx-story-readtime">
            <Clock size={12} />
            {blog.readTime || calculateReadTime(blog.content)}
          </span>
        </div>

        <div className="kx-story-actions">
          <div className="kx-story-action-group">
            <button
              onClick={handleLikeClick}
              className={`kx-action-btn ${liked ? 'is-active' : ''}`}
              title={isAuthenticated ? (liked ? 'Unlike post' : 'Like post') : 'Log in to like'}
              type="button"
              aria-label="Like post"
              disabled={likePending}
            >
              <Heart size={15} fill={liked ? 'currentColor' : 'none'} />
              <span>{likesCount}</span>
            </button>
            <Link to={`${blogUrl}#comments`} className="kx-action-btn" title="Comments" aria-label="Comments">
              <MessageSquare size={15} />
              <span>{blog.commentsCount || 0}</span>
            </Link>
          </div>

          <button
            onClick={handleBookmarkClick}
            className={`kx-action-btn ${bookmarked ? 'is-active' : ''}`}
            title={bookmarked ? 'Remove bookmark' : 'Bookmark post'}
            type="button"
            aria-label="Bookmark"
            disabled={bookmarkPending}
          >
            <Bookmark size={15} fill={bookmarked ? 'currentColor' : 'none'} />
          </button>
        </div>
      </div>
    </article>
  );
};

export default BlogCard;
