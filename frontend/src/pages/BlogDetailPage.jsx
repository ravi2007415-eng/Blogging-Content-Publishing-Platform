import React, { useState, useEffect, useContext } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { blogApi } from '../api/blogApi';
import { bookmarkApi } from '../api/bookmarkApi';
import { AuthContext } from '../context/AuthContext';
import { CommentSection } from '../components/CommentSection';
import { UserAvatar } from '../components/UserAvatar';
import { formatDate, calculateReadTime } from '../utils/helpers';
import { ArrowLeft, Clock, Heart, Bookmark, Share2, Tag, Check, Calendar, Image as ImageIcon, Loader2 } from 'lucide-react';

export const BlogDetailPage = () => {
  const { idOrSlug } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useContext(AuthContext);
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);

  const [liked, setLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(0);
  const [bookmarked, setBookmarked] = useState(false);
  const [likePending, setLikePending] = useState(false);
  const [bookmarkPending, setBookmarkPending] = useState(false);
  const [actionError, setActionError] = useState('');
  const [copied, setCopied] = useState(false);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const fetchBlog = async () => {
      setLoading(true);
      setActionError('');
      setImgError(false);
      try {
        let data = null;
        if (/^\d+$/.test(idOrSlug)) {
          try {
            data = await blogApi.getBlogById(idOrSlug);
          } catch {
            data = await blogApi.getBlogBySlug(idOrSlug);
          }
        } else {
          data = await blogApi.getBlogBySlug(idOrSlug);
        }
        if (cancelled) return;
        setBlog(data);
        setLikesCount(data?.likesCount || 0);

        if (data?.id) {
          try {
            const likeStatus = await blogApi.getLikeStatus(data.id);
            if (!cancelled) {
              setLiked(Boolean(likeStatus?.liked));
              setLikesCount(Number(likeStatus?.totalLikes ?? data.likesCount ?? 0));
            }
          } catch {
            // ignore like status failure; counts from blog response still apply
          }

          if (isAuthenticated) {
            try {
              const bookmarks = await bookmarkApi.getMyBookmarks();
              if (!cancelled) {
                setBookmarked(
                  (Array.isArray(bookmarks) ? bookmarks : []).some(
                    (b) => String(b.id) === String(data.id)
                  )
                );
              }
            } catch {
              // ignore bookmark lookup failure
            }
          } else if (!cancelled) {
            setBookmarked(false);
          }
        }
      } catch (err) {
        console.warn('Failed to load blog:', err?.response?.data?.message || err.message);
        if (!cancelled) setBlog(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    fetchBlog();
    return () => {
      cancelled = true;
    };
  }, [idOrSlug, isAuthenticated]);

  if (loading) {
    return (
      <div className="py-20 flex flex-col items-center justify-center text-slate-500 gap-3">
        <Loader2 size={32} className="animate-spin text-blue-600" />
        <span className="text-sm">Loading article...</span>
      </div>
    );
  }

  if (!blog) {
    return (
      <div className="page-container py-20 text-center">
        <h2 className="text-xl font-bold text-slate-900">Article not found</h2>
        <p className="text-sm text-slate-500 mt-1">The story may have been removed or the link is invalid.</p>
        <Link to="/" className="btn btn-primary mt-4 inline-block">Back to Feed</Link>
      </div>
    );
  }

  const imageUrl = blog.coverImageUrl || blog.coverImage;
  const author = blog.author || {};
  const isLiveAuthor = Boolean(user?.username && author.username && user.username === author.username);
  const authorName = (isLiveAuthor
    ? (user.fullName || user.username)
    : (author.fullName || author.name || author.username)) || 'Technical Writer';
  const authorAvatar = isLiveAuthor ? user.avatarUrl : author.avatarUrl;
  const authorBio = isLiveAuthor ? user.bio : author.bio;
  const authorUsername = isLiveAuthor ? user.username : author.username;
  const authorLink = authorUsername ? `/u/${encodeURIComponent(authorUsername)}` : null;

  const handleLike = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (likePending) return;
    setLikePending(true);
    setActionError('');
    try {
      const res = await blogApi.toggleLike(blog.id);
      setLiked(Boolean(res.liked));
      setLikesCount(Number(res.totalLikes) || 0);
    } catch (err) {
      setActionError(err.response?.data?.message || 'Unable to update like right now.');
    } finally {
      setLikePending(false);
    }
  };

  const handleBookmark = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (bookmarkPending) return;
    setBookmarkPending(true);
    setActionError('');
    try {
      const res = await bookmarkApi.toggleBookmark(blog.id);
      setBookmarked(Boolean(res.bookmarked));
    } catch (err) {
      setActionError(err.response?.data?.message || 'Unable to update bookmark right now.');
    } finally {
      setBookmarkPending(false);
    }
  };

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const hasImage = Boolean(imageUrl) && !imgError;

  return (
    <article className="blog-detail-container">
      {/* Back button */}
      <Link to="/" className="back-link">
        <ArrowLeft size={16} />
        <span>Back to Feed</span>
      </Link>

      {/* Header Info */}
      <header className="mb-6">
        {blog.category && (
          <div className="mb-3">
            <span className="badge badge-primary">
              {blog.category.name}
              {blog.subCategoryName && blog.subCategoryName !== 'General' && (
                <span className="opacity-75"> → {blog.subCategoryName}</span>
              )}
            </span>
          </div>
        )}
        <h1 className="detail-title">{blog.title}</h1>

        <div className="detail-author-row">
          {authorLink ? (
            <Link
              to={authorLink}
              className="author-meta-large author-meta-link"
              title={`View ${authorName}'s profile`}
            >
              <UserAvatar src={authorAvatar} name={authorName} size={46} alt="" />
              <span className="author-meta-text">
                <span className="author-name-lg">{authorName}</span>
                <span className="author-bio">{authorBio || (isLiveAuthor ? 'Add a bio from your profile.' : 'Writer and contributor on Keryx.')}</span>
              </span>
            </Link>
          ) : (
            <div className="author-meta-large">
              <UserAvatar src={authorAvatar} name={authorName} size={46} alt="" />
              <div className="author-meta-text">
                <h4 className="author-name-lg">{authorName}</h4>
                <p className="author-bio">{authorBio || (isLiveAuthor ? 'Add a bio from your profile.' : 'Writer and contributor on Keryx.')}</p>
              </div>
            </div>
          )}

          <div className="meta-stats-column">
            <span className="meta-item">
              <Calendar size={14} className="text-blue" />
              {formatDate(blog.createdAt)}
            </span>
            <span className="meta-item">
              <Clock size={14} className="text-blue" />
              {blog.readTime || calculateReadTime(blog.content)}
            </span>
          </div>
        </div>
      </header>

      {/* Cover Image */}
      {imageUrl && (
        <div className="detail-cover-wrapper">
          {hasImage ? (
            <img
              src={imageUrl}
              alt={blog.title}
              className="detail-cover-img"
              onError={() => setImgError(true)}
            />
          ) : (
            <div className="h-64 flex flex-col items-center justify-center bg-slate-100 text-slate-400 gap-2">
              <ImageIcon size={36} />
              <span className="text-sm">No cover image available</span>
            </div>
          )}
        </div>
      )}

      {/* Main Body Content */}
      <div className="detail-body-wrapper">
        <div className="article-content">
          {(blog.content || '').split('\n\n').map((paragraph, index) => {
            if (paragraph.startsWith('### ')) {
              return <h3 key={index} className="content-h3">{paragraph.replace('### ', '')}</h3>;
            }
            if (paragraph.startsWith('#### ')) {
              return <h4 key={index} className="content-h4">{paragraph.replace('#### ', '')}</h4>;
            }
            if (paragraph.startsWith('> ')) {
              return <blockquote key={index} className="content-quote">{paragraph.replace('> ', '')}</blockquote>;
            }
            if (paragraph.startsWith('```')) {
              const lines = paragraph.split('\n');
              const code = lines.slice(1, -1).join('\n');
              return (
                <pre key={index} className="content-code-block">
                  <code>{code || paragraph}</code>
                </pre>
              );
            }
            return <p key={index} className="content-p">{paragraph}</p>;
          })}
        </div>

        {/* Tags Row */}
        {blog.tags && blog.tags.length > 0 && (
          <div className="detail-tags-row">
            <Tag size={16} className="text-slate-400" />
            {blog.tags.map((t, idx) => (
              <span key={idx} className="tag-pill">
                #{t.name || t}
              </span>
            ))}
          </div>
        )}

        {actionError && (
          <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700">
            {actionError}
          </div>
        )}

        {/* Engagement Floating Actions */}
        <div className="detail-actions-bar">
          <button
            onClick={handleLike}
            className={`btn ${liked ? 'btn-primary' : 'btn-secondary'} action-btn-large`}
            type="button"
            disabled={likePending}
          >
            {likePending ? <Loader2 size={18} className="animate-spin" /> : <Heart size={18} fill={liked ? 'currentColor' : 'none'} />}
            <span>{likesCount} {likesCount === 1 ? 'Like' : 'Likes'}</span>
          </button>

          <button
            onClick={handleBookmark}
            className={`btn ${bookmarked ? 'btn-primary' : 'btn-secondary'} action-btn-large`}
            type="button"
            disabled={bookmarkPending}
          >
            {bookmarkPending ? <Loader2 size={18} className="animate-spin" /> : <Bookmark size={18} fill={bookmarked ? 'currentColor' : 'none'} />}
            <span>{bookmarked ? 'Bookmarked' : 'Save Story'}</span>
          </button>

          <button onClick={handleShare} className="btn btn-secondary action-btn-large" type="button">
            {copied ? <Check size={18} className="text-emerald-600" /> : <Share2 size={18} />}
            <span>{copied ? 'Link Copied!' : 'Share'}</span>
          </button>
        </div>
      </div>

      {/* Discussion / Comments Section */}
      <CommentSection blogId={blog.id} />
    </article>
  );
};

export default BlogDetailPage;
