import React, { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, MessageSquare, Bookmark, Clock, Image as ImageIcon } from 'lucide-react';
import { formatDate, calculateReadTime } from '../utils/helpers';
import { AuthContext } from '../context/AuthContext';
import { blogApi } from '../api/blogApi';
import { bookmarkApi } from '../api/bookmarkApi';
import { UserAvatar } from './UserAvatar';

export const BlogCard = ({ blog, onToggleLike, onToggleBookmark }) => {
  const { isAuthenticated, user } = useContext(AuthContext);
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
  const author = blog.author || {};
  const isLiveAuthor = Boolean(user?.username && author.username && user.username === author.username);
  const authorName = (isLiveAuthor
    ? (user.fullName || user.username)
    : (author.fullName || author.name || author.username)) || 'Keryx Editorial';
  const authorAvatar = isLiveAuthor ? user.avatarUrl : author.avatarUrl;
  const authorUsername = isLiveAuthor ? user.username : author.username;
  const authorLink = authorUsername ? `/u/${encodeURIComponent(authorUsername)}` : null;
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
          {authorLink ? (
            <Link
              to={authorLink}
              className="kx-story-author kx-story-author--link"
              title={`View ${authorName}'s profile`}
            >
              <UserAvatar src={authorAvatar} name={authorName} size={30} alt="" />
              <span className="kx-story-author-text">
                <span className="kx-story-author-name">{authorName}</span>
                <span className="kx-story-date">{formatDate(blog.createdAt)}</span>
              </span>
            </Link>
          ) : (
            <div className="kx-story-author">
              <UserAvatar src={authorAvatar} name={authorName} size={30} alt="" />
              <div className="kx-story-author-text">
                <span className="kx-story-author-name">{authorName}</span>
                <span className="kx-story-date">{formatDate(blog.createdAt)}</span>
              </div>
            </div>
          )}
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
