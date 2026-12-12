import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, MessageSquare, Bookmark, Clock, ArrowUpRight, Image as ImageIcon } from 'lucide-react';
import { formatDate, calculateReadTime } from '../utils/helpers';

export const BlogCard = ({ blog, onToggleLike, onToggleBookmark }) => {
  const [liked, setLiked] = useState(blog.isLiked || false);
  const [likesCount, setLikesCount] = useState(blog.likesCount || 0);
  const [bookmarked, setBookmarked] = useState(blog.isBookmarked || false);
  const [imgError, setImgError] = useState(false);

  const handleLikeClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setLiked(!liked);
    setLikesCount((prev) => (liked ? prev - 1 : prev + 1));
    if (onToggleLike) onToggleLike(blog.id);
  };

  const handleBookmarkClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setBookmarked(!bookmarked);
    if (onToggleBookmark) onToggleBookmark(blog.id);
  };

  const imageUrl = blog.coverImageUrl || blog.coverImage;
  const hasImage = Boolean(imageUrl) && !imgError;
  const authorName = blog.author?.fullName || blog.author?.name || blog.author?.username || 'Alex Rivera';
  const blogUrl = `/blog/${blog.slug || blog.id}`;

  return (
    <article className="targo-blog-card">
      {/* 1. Chamfered Card Visual Header */}
      <div className="targo-blog-media">
        <Link to={blogUrl} className="card-image-link" tabIndex={-1} aria-label={blog.title}>
          {hasImage ? (
            <img
              src={imageUrl}
              alt={blog.title}
              className="targo-blog-img"
              loading="lazy"
              onError={() => setImgError(true)}
            />
          ) : (
            <div className="card-image-placeholder" style={{ background: 'transparent', color: '#ffffff' }}>
              <ImageIcon size={28} style={{ opacity: 0.7 }} />
              <span className="placeholder-text" style={{ color: 'rgba(255,255,255,0.75)' }}>
                Editorial Story
              </span>
            </div>
          )}
        </Link>

        {blog.category && (
          <span className="targo-blog-pill">
            {blog.category.name}
            {blog.subCategoryName && blog.subCategoryName !== 'General'
              ? ` · ${blog.subCategoryName}`
              : ''}
          </span>
        )}
      </div>

      {/* 2. Card Body */}
      <div className="targo-blog-body">
        <h3 className="targo-blog-title">
          <Link to={blogUrl} title={blog.title}>
            <span>{blog.title}</span>
            <ArrowUpRight size={15} className="title-arrow" />
          </Link>
        </h3>

        <p className="targo-blog-summary">{blog.summary}</p>

        {/* 3. Author & Reading Time */}
        <div className="targo-blog-author-row">
          <div className="author-meta">
            <img
              src={blog.author?.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80'}
              alt={authorName}
              className="author-avatar"
              loading="lazy"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80';
              }}
            />
            <div className="author-info">
              <span className="author-name targo-quant">{authorName}</span>
              <span className="post-date">{formatDate(blog.createdAt)}</span>
            </div>
          </div>

          <span className="read-time-pill targo-quant">
            <Clock size={12} />
            <span>{blog.readTime || calculateReadTime(blog.content)}</span>
          </span>
        </div>

        {/* 4. Interactive Footer Actions */}
        <div className="targo-blog-footer">
          <div className="action-stats">
            <button
              onClick={handleLikeClick}
              className={`action-btn ${liked ? 'liked' : ''}`}
              title="Like post"
              type="button"
              aria-label="Like post"
            >
              <Heart size={15} fill={liked ? 'currentColor' : 'none'} />
              <span>{likesCount}</span>
            </button>
            <Link to={`${blogUrl}#comments`} className="action-btn" title="Comments" aria-label="Comments">
              <MessageSquare size={15} />
              <span>{blog.commentsCount || 0}</span>
            </Link>
          </div>

          <button
            onClick={handleBookmarkClick}
            className={`action-btn bookmark-btn ${bookmarked ? 'bookmarked' : ''}`}
            title={bookmarked ? 'Remove bookmark' : 'Bookmark post'}
            type="button"
            aria-label="Bookmark"
          >
            <Bookmark size={15} fill={bookmarked ? 'currentColor' : 'none'} />
          </button>
        </div>
      </div>
    </article>
  );
};

export default BlogCard;
