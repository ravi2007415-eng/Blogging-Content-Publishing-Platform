import React, { useState, useEffect, useContext, useCallback } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { CategoryContext } from '../context/CategoryContext';
import { blogApi } from '../api/blogApi';
import { bookmarkApi } from '../api/bookmarkApi';
import { BlogCard } from '../components/BlogCard';
import { Bookmark, Layers, Sparkles, Loader2 } from 'lucide-react';

const FOLLOWED_KEY = 'keryx_followed_categories';

const loadFollowedCategories = () => {
  try {
    const raw = localStorage.getItem(FOLLOWED_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export const UserDashboardPage = () => {
  const { user, isAuthenticated } = useContext(AuthContext);
  const { categories } = useContext(CategoryContext);
  const location = useLocation();
  const isBookmarksRoute = location.pathname === '/bookmarks';

  const [activeTab, setActiveTab] = useState(isBookmarksRoute ? 'bookmarks' : 'feed');
  const [blogsList, setBlogsList] = useState([]);
  const [bookmarks, setBookmarks] = useState([]);
  const [loadingBlogs, setLoadingBlogs] = useState(true);
  const [loadingBookmarks, setLoadingBookmarks] = useState(false);
  const [error, setError] = useState('');
  const [followedCats, setFollowedCats] = useState(loadFollowedCategories);

  const displayName = user?.fullName || user?.name || user?.username || 'Reader';

  useEffect(() => {
    setActiveTab(isBookmarksRoute ? 'bookmarks' : 'feed');
  }, [isBookmarksRoute]);

  useEffect(() => {
    try {
      localStorage.setItem(FOLLOWED_KEY, JSON.stringify(followedCats));
    } catch {
      // storage unavailable; following is still applied for this session
    }
  }, [followedCats]);

  useEffect(() => {
    const fetchBlogs = async () => {
      setLoadingBlogs(true);
      setError('');
      try {
        const res = await blogApi.getBlogs(0, 100);
        const data = res?.content || (Array.isArray(res) ? res : []);
        setBlogsList(data);
      } catch (err) {
        console.error('Failed to load feed:', err);
        setBlogsList([]);
        setError(err.response?.data?.message || 'Failed to load articles. Please try again later.');
      } finally {
        setLoadingBlogs(false);
      }
    };
    fetchBlogs();
  }, []);

  const fetchBookmarks = useCallback(async () => {
    if (!isAuthenticated) {
      setBookmarks([]);
      return;
    }
    setLoadingBookmarks(true);
    try {
      const data = await bookmarkApi.getMyBookmarks();
      setBookmarks(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to load bookmarks:', err);
      setBookmarks([]);
    } finally {
      setLoadingBookmarks(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchBookmarks();
  }, [fetchBookmarks]);

  const toggleFollow = (catName) => {
    setFollowedCats((prev) =>
      prev.includes(catName) ? prev.filter((c) => c !== catName) : [...prev, catName]
    );
  };

  const personalizedPosts =
    followedCats.length === 0
      ? blogsList
      : blogsList.filter((b) =>
          followedCats.some((fc) => fc.toLowerCase() === b.category?.name?.toLowerCase())
        );

  return (
    <div className="page-container user-dashboard-page space-y-6">
      {/* Hero Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 lg:p-8 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <img
              src={user?.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80'}
              alt={displayName}
              className="w-16 h-16 rounded-full object-cover border-2 border-slate-200"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80';
              }}
            />
            <div>
              <span className="badge badge-primary text-xs mb-1">{user?.role || 'ROLE_USER'}</span>
              <h1 className="text-2xl font-extrabold text-slate-900">{displayName}</h1>
              <p className="text-xs text-slate-500">{user?.email || 'Sign in to personalize your feed'}</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to="/bookmarks" className="btn btn-outline text-xs inline-flex items-center gap-1.5">
              <Bookmark size={14} />
              <span>Bookmarks ({bookmarks.length})</span>
            </Link>
            <Link to="/events" className="btn btn-secondary text-xs">Events</Link>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-3 border-b border-slate-200 pb-3">
        <button
          type="button"
          className={`pill-btn text-xs inline-flex items-center gap-1.5 ${activeTab === 'feed' ? 'active' : ''}`}
          onClick={() => setActiveTab('feed')}
        >
          <Sparkles size={14} />
          <span>For You</span>
        </button>
        <button
          type="button"
          className={`pill-btn text-xs inline-flex items-center gap-1.5 ${activeTab === 'bookmarks' ? 'active' : ''}`}
          onClick={() => setActiveTab('bookmarks')}
        >
          <Bookmark size={14} />
          <span>Saved Bookmarks ({bookmarks.length})</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Left Column: Feed or Bookmarks */}
        <div className="lg:col-span-2 space-y-4">
          {activeTab === 'feed' ? (
            <>
              <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <Sparkles size={18} className="text-blue-600" />
                <span>
                  {followedCats.length === 0 ? 'Latest Articles' : 'Personalized Feed'} ({personalizedPosts.length})
                </span>
              </h2>
              {followedCats.length === 0 && !loadingBlogs && !error && (
                <p className="text-xs text-slate-500">
                  Follow channels on the right to tailor this feed. Showing all latest articles for now.
                </p>
              )}
              {loadingBlogs ? (
                <div className="py-12 flex items-center justify-center gap-2 text-sm text-slate-500">
                  <Loader2 size={18} className="animate-spin text-blue-600" />
                  <span>Loading articles...</span>
                </div>
              ) : error ? (
                <div className="bg-rose-50 border border-rose-200 rounded-xl p-6 text-center text-sm text-rose-700">
                  {error}
                </div>
              ) : personalizedPosts.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-500">
                  No articles found for your followed channels yet. Try following more channels.
                </div>
              ) : (
                <div className="blogs-grid">
                  {personalizedPosts.map((blog) => (
                    <BlogCard key={blog.id} blog={blog} />
                  ))}
                </div>
              )}
            </>
          ) : (
            <>
              <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <Bookmark size={18} className="text-blue-600" />
                <span>Saved Bookmarks ({bookmarks.length})</span>
              </h2>
              {!isAuthenticated ? (
                <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-500">
                  <Link to="/login" className="text-blue-600 font-semibold hover:underline">Log in</Link>{' '}
                  to view and manage your saved bookmarks.
                </div>
              ) : loadingBookmarks ? (
                <div className="py-12 flex items-center justify-center gap-2 text-sm text-slate-500">
                  <Loader2 size={18} className="animate-spin text-blue-600" />
                  <span>Loading bookmarks...</span>
                </div>
              ) : bookmarks.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-500">
                  No bookmarks yet. Tap the bookmark icon on any article to save it here.
                </div>
              ) : (
                <div className="blogs-grid">
                  {bookmarks.map((blog) => (
                    <BlogCard key={blog.id} blog={blog} />
                  ))}
                </div>
              )}
            </>
          )}
        </div>

        {/* Right Column: Followed Categories & Quick Links */}
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
            <h3 className="font-bold text-base text-slate-900 flex items-center gap-2 mb-2">
              <Layers size={16} className="text-blue-600" />
              <span>Follow Channels</span>
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Select channels to customize your personalized feed.
            </p>

            <div className="space-y-2">
              {categories.length === 0 && (
                <p className="text-xs text-slate-400">No channels available.</p>
              )}
              {categories.map((cat) => {
                const isFollowed = followedCats.includes(cat.name);
                return (
                  <div key={cat.id} className="flex justify-between items-center p-2.5 rounded-lg border border-slate-100 bg-slate-50 hover:bg-white hover:border-slate-300 transition">
                    <span className="text-xs font-semibold text-slate-800">{cat.name}</span>
                    <button
                      type="button"
                      onClick={() => toggleFollow(cat.name)}
                      className={`btn btn-xs ${isFollowed ? 'btn-primary' : 'btn-outline'}`}
                    >
                      {isFollowed ? 'Following' : '+ Follow'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
            <h3 className="font-bold text-base text-slate-900 flex items-center gap-2 mb-3">
              <Bookmark size={16} className="text-blue-600" />
              <span>Quick Shortcuts</span>
            </h3>
            <div className="space-y-2">
              <Link to="/bookmarks" className="btn btn-outline w-full text-center text-xs justify-center">
                View Saved Bookmarks
              </Link>
              <Link to="/events" className="btn btn-secondary w-full text-center text-xs justify-center">
                Explore Upcoming Events
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserDashboardPage;
