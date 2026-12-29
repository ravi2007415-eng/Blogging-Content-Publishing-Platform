import React, { useContext, useState, useEffect, useCallback } from 'react';
import { AuthContext } from '../context/AuthContext';
import { blogApi } from '../api/blogApi';
import { bookmarkApi } from '../api/bookmarkApi';
import { authApi } from '../api/authApi';
import { BlogCard } from '../components/BlogCard';
import { Mail, PenSquare, Bookmark, ShieldCheck, Loader2, Pencil, CheckCircle2, AlertCircle, X } from 'lucide-react';
import { Link } from 'react-router-dom';

const DEFAULT_AVATAR = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80';

export const ProfilePage = () => {
  const { user, isAuthenticated, updateUser } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState('published');
  const [myBlogs, setMyBlogs] = useState([]);
  const [bookmarkedBlogs, setBookmarkedBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  // Profile editing
  const [editing, setEditing] = useState(false);
  const [fullName, setFullName] = useState('');
  const [bio, setBio] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState({ type: '', text: '' });

  const displayName = user?.fullName || user?.name || user?.username || 'User';

  useEffect(() => {
    if (!user) return;
    setFullName(user.fullName || user.name || '');
    setBio(user.bio || '');
    setAvatarUrl(user.avatarUrl || '');
  }, [user]);

  const fetchData = useCallback(async () => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setLoadError('');
    const [blogsResult, bookmarksResult] = await Promise.allSettled([
      blogApi.getMyBlogs(),
      bookmarkApi.getMyBookmarks(),
    ]);

    if (blogsResult.status === 'fulfilled') {
      setMyBlogs(Array.isArray(blogsResult.value) ? blogsResult.value : []);
    } else {
      setMyBlogs([]);
      setLoadError(blogsResult.reason?.response?.data?.message || 'Failed to load your articles.');
    }

    if (bookmarksResult.status === 'fulfilled') {
      setBookmarkedBlogs(Array.isArray(bookmarksResult.value) ? bookmarksResult.value : []);
    } else {
      setBookmarkedBlogs([]);
    }
    setLoading(false);
  }, [isAuthenticated]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (saving) return;
    if (!fullName.trim()) {
      setSaveMessage({ type: 'error', text: 'Full name is required.' });
      return;
    }
    setSaving(true);
    setSaveMessage({ type: '', text: '' });
    try {
      const updated = await authApi.updateProfile({
        fullName: fullName.trim(),
        bio,
        avatarUrl,
      });
      if (updateUser) updateUser(updated);
      setEditing(false);
      setSaveMessage({ type: 'success', text: 'Profile updated successfully.' });
    } catch (err) {
      setSaveMessage({
        type: 'error',
        text: err.response?.data?.message || 'Failed to update profile. Please try again.',
      });
    } finally {
      setSaving(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="profile-page-container">
        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center shadow-sm">
          <h2 className="text-xl font-bold text-slate-900">Sign in to view your profile</h2>
          <p className="text-sm text-slate-500 mt-1">Manage your articles, bookmarks, and public author details.</p>
          <Link to="/login" className="btn btn-primary mt-5 inline-flex">Go to Login</Link>
        </div>
      </div>
    );
  }

  const renderedList = activeTab === 'published' ? myBlogs : bookmarkedBlogs;

  return (
    <div className="profile-page-container space-y-6">
      {/* Profile Header Banner */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 lg:p-8 shadow-sm flex flex-wrap justify-between items-start gap-6">
        <div className="flex items-center gap-5">
          <img
            src={user?.avatarUrl || DEFAULT_AVATAR}
            alt={displayName}
            className="w-20 h-20 rounded-full object-cover border-2 border-slate-200 shadow-xs"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = DEFAULT_AVATAR;
            }}
          />
          <div className="space-y-1">
            <h1 className="text-2xl font-extrabold text-slate-900">{displayName}</h1>
            <p className="text-sm text-slate-500 flex items-center gap-1.5">
              <Mail size={14} className="text-blue-600" /> {user?.email}
            </p>
            {user?.username && (
              <p className="text-xs text-slate-400">@{user.username}</p>
            )}
            {user?.bio && (
              <p className="text-sm text-slate-600 max-w-xl pt-1">{user.bio}</p>
            )}
            <div className="pt-1">
              <span className="badge badge-primary inline-flex items-center gap-1 text-xs">
                <ShieldCheck size={13} />
                <span>{user?.role || 'ROLE_USER'}</span>
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => {
              setEditing((v) => !v);
              setSaveMessage({ type: '', text: '' });
            }}
            className="btn btn-secondary inline-flex items-center gap-2"
          >
            {editing ? <X size={16} /> : <Pencil size={16} />}
            <span>{editing ? 'Cancel' : 'Edit Profile'}</span>
          </button>
          <Link to="/write" className="btn btn-primary inline-flex items-center gap-2">
            <PenSquare size={16} />
            <span>Write New Story</span>
          </Link>
        </div>
      </div>

      {/* Inline edit form */}
      {editing && (
        <form onSubmit={handleSaveProfile} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
          <h3 className="text-base font-bold text-slate-900">Edit Profile</h3>
          {saveMessage.text && (
            <div
              className={`px-4 py-2.5 rounded-lg text-xs font-medium border ${
                saveMessage.type === 'error'
                  ? 'bg-rose-50 border-rose-200 text-rose-700'
                  : 'bg-emerald-50 border-emerald-200 text-emerald-700'
              }`}
            >
              {saveMessage.text}
            </div>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="form-label" htmlFor="profile-fullname">Full Name</label>
              <input
                id="profile-fullname"
                type="text"
                className="input-field"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="form-label" htmlFor="profile-avatar">Avatar Image URL</label>
              <input
                id="profile-avatar"
                type="url"
                className="input-field"
                placeholder="https://..."
                value={avatarUrl}
                onChange={(e) => setAvatarUrl(e.target.value)}
              />
            </div>
          </div>
          <div>
            <label className="form-label" htmlFor="profile-bio">Short Bio</label>
            <textarea
              id="profile-bio"
              rows="3"
              className="input-field"
              placeholder="Tell readers a little about yourself..."
              value={bio}
              onChange={(e) => setBio(e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" className="btn btn-secondary" onClick={() => setEditing(false)} disabled={saving}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary inline-flex items-center gap-2" disabled={saving}>
              {saving && <Loader2 size={15} className="animate-spin" />}
              <span>{saving ? 'Saving...' : 'Save Changes'}</span>
            </button>
          </div>
        </form>
      )}

      {saveMessage.text && !editing && (
        <div
          className={`px-4 py-2.5 rounded-lg text-xs font-medium border flex items-center gap-2 ${
            saveMessage.type === 'error'
              ? 'bg-rose-50 border-rose-200 text-rose-700'
              : 'bg-emerald-50 border-emerald-200 text-emerald-700'
          }`}
        >
          {saveMessage.type === 'error' ? <AlertCircle size={15} /> : <CheckCircle2 size={15} />}
          <span>{saveMessage.text}</span>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-3 border-b border-slate-200 pb-3">
        <button
          className={`pill-btn text-xs inline-flex items-center gap-1.5 ${activeTab === 'published' ? 'active' : ''}`}
          onClick={() => setActiveTab('published')}
        >
          <PenSquare size={14} />
          <span>My Articles ({myBlogs.length})</span>
        </button>

        <button
          className={`pill-btn text-xs inline-flex items-center gap-1.5 ${activeTab === 'bookmarks' ? 'active' : ''}`}
          onClick={() => setActiveTab('bookmarks')}
        >
          <Bookmark size={14} />
          <span>Bookmarks ({bookmarkedBlogs.length})</span>
        </button>
      </div>

      {/* Tab Content */}
      <section>
        {loading ? (
          <div className="py-12 flex items-center justify-center gap-2 text-sm text-slate-500">
            <Loader2 size={18} className="animate-spin text-blue-600" />
            <span>Loading your content...</span>
          </div>
        ) : activeTab === 'published' && loadError ? (
          <div className="bg-rose-50 border border-rose-200 rounded-xl p-6 text-center text-sm text-rose-700">
            {loadError}
          </div>
        ) : renderedList.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-500">
            {activeTab === 'published'
              ? 'You have not published any articles yet.'
              : 'No bookmarks yet. Bookmark articles to read them later.'}
          </div>
        ) : (
          <div className="blogs-grid">
            {renderedList.map((blog) => (
              <BlogCard key={blog.id} blog={blog} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default ProfilePage;
