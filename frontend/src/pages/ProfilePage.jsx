import React, { useContext, useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { blogApi } from '../api/blogApi';
import { bookmarkApi } from '../api/bookmarkApi';
import { authApi } from '../api/authApi';
import { BlogCard } from '../components/BlogCard';
import { UserAvatar } from '../components/UserAvatar';
import { formatJoinedDate, formatCount } from '../utils/helpers';
import {
  Mail, PenSquare, Bookmark, Loader2, Pencil, CheckCircle2, AlertCircle, X,
  Camera, Trash2, Calendar, FileText,
} from 'lucide-react';

const MAX_AVATAR_BYTES = 2 * 1024 * 1024;
const ALLOWED_AVATAR_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const BIO_MAX = 150;

export const ProfilePage = () => {
  const { username: routeUsername } = useParams();
  const { user, isAuthenticated, loading: authLoading, updateUser } = useContext(AuthContext);

  const hasRouteUsername = Boolean(routeUsername);
  const ownUsername = user?.username || '';
  const isSelf = Boolean(
    isAuthenticated &&
    user &&
    (!hasRouteUsername || routeUsername.toLowerCase() === ownUsername.toLowerCase())
  );
  const requiresAuth = !hasRouteUsername && !authLoading && !isAuthenticated;
  const profileUsername = isSelf ? ownUsername : routeUsername;

  const [publicProfile, setPublicProfile] = useState(null);
  const [blogs, setBlogs] = useState([]);
  const [bookmarks, setBookmarks] = useState([]);
  const [likedBlogs, setLikedBlogs] = useState([]);
  const [commentedBlogs, setCommentedBlogs] = useState([]);
  const [activeTab, setActiveTab] = useState('stories');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [profileMissing, setProfileMissing] = useState(false);

  const [editing, setEditing] = useState(false);
  const [fullName, setFullName] = useState('');
  const [bio, setBio] = useState('');
  const [pendingFile, setPendingFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [removePhoto, setRemovePhoto] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState({ type: '', text: '' });
  const [photoError, setPhotoError] = useState('');
  const fileInputRef = useRef(null);

  const profile = isSelf ? user : publicProfile;

  useEffect(() => {
    if (!previewUrl) return undefined;
    return () => URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  useEffect(() => {
    const tab = searchParams.get('tab');
    if (isSelf && ['stories','saved','liked','commented'].includes(tab)) setActiveTab(tab);
    else if (!isSelf) setActiveTab('stories');
  }, [searchParams, isSelf]);

  useEffect(() => {
    setEditing(false);
    setPendingFile(null);
    setPreviewUrl('');
    setRemovePhoto(false);
    setPhotoError('');
    setSaveMessage({ type: '', text: '' });
    if (!searchParams.get('tab')) setActiveTab('stories');
  }, [routeUsername]);

  const fetchData = useCallback(async () => {
    if (requiresAuth) {
      setLoading(false);
      return;
    }
    if (!isSelf && !routeUsername) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setLoadError('');
    setProfileMissing(false);

    if (isSelf) {
      const [blogsResult, bookmarksResult, likedResult, commentedResult] = await Promise.allSettled([
        blogApi.getMyBlogs(),
        bookmarkApi.getMyBookmarks(),
        bookmarkApi.getMyLiked(),
        bookmarkApi.getMyCommented(),
      ]);

      if (blogsResult.status === 'fulfilled') {
        setBlogs(Array.isArray(blogsResult.value) ? blogsResult.value : []);
      } else {
        setBlogs([]);
        setLoadError(blogsResult.reason?.response?.data?.message || 'Failed to load your stories.');
      }

      setBookmarks(bookmarksResult.status === 'fulfilled' && Array.isArray(bookmarksResult.value) ? bookmarksResult.value : []);
      setLikedBlogs(likedResult.status === 'fulfilled' && Array.isArray(likedResult.value) ? likedResult.value : []);
      setCommentedBlogs(commentedResult.status === 'fulfilled' && Array.isArray(commentedResult.value) ? commentedResult.value : []);
    } else {
      setPublicProfile(null);
      const [profileResult, blogsResult] = await Promise.allSettled([
        authApi.getPublicProfile(routeUsername),
        blogApi.getPublishedByAuthor(routeUsername),
      ]);

      if (profileResult.status === 'fulfilled') {
        setPublicProfile(profileResult.value);
      } else {
        setPublicProfile(null);
        setProfileMissing(profileResult.reason?.response?.status === 404);
        setLoadError(profileResult.reason?.response?.data?.message || 'We could not load this profile.');
      }

      if (blogsResult.status === 'fulfilled') {
        setBlogs(Array.isArray(blogsResult.value) ? blogsResult.value : []);
      } else {
        setBlogs([]);
      }
    }

    setLoading(false);
  }, [isSelf, requiresAuth, routeUsername]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const publishedStories = useMemo(() => {
    if (!isSelf) return blogs;
    return blogs.filter((b) => !b.status || b.status === 'PUBLISHED');
  }, [blogs, isSelf]);

  const totalViews = useMemo(
    () => publishedStories.reduce((sum, b) => sum + (Number(b.viewsCount) || 0), 0),
    [publishedStories]
  );
  const totalLikes = useMemo(
    () => publishedStories.reduce((sum, b) => sum + (Number(b.likesCount) || 0), 0),
    [publishedStories]
  );

  const clearPendingPhoto = () => {
    setPendingFile(null);
    setPreviewUrl('');
    setRemovePhoto(false);
    setPhotoError('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const resetEditState = () => {
    setEditing(false);
    clearPendingPhoto();
  };

  const startEditing = (openPicker = false) => {
    if (!profile) return;
    setFullName(profile.fullName || profile.name || '');
    setBio(profile.bio || '');
    clearPendingPhoto();
    setSaveMessage({ type: '', text: '' });
    setEditing(true);
    if (openPicker && fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoError('');
    setSaveMessage({ type: '', text: '' });

    if (!ALLOWED_AVATAR_TYPES.includes(file.type)) {
      setPhotoError('Please choose a JPG, PNG or WEBP photo.');
      e.target.value = '';
      return;
    }
    if (file.size > MAX_AVATAR_BYTES) {
      setPhotoError('That photo is larger than 2 MB. Please choose a smaller one.');
      e.target.value = '';
      return;
    }

    setPendingFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setRemovePhoto(false);
  };

  const handleRemovePhoto = () => {
    setPendingFile(null);
    setPreviewUrl('');
    setRemovePhoto(true);
    setPhotoError('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (saving) return;

    const cleanName = fullName.trim().replace(/\s+/g, ' ');
    const cleanBio = bio.trim();

    if (!cleanName) {
      setSaveMessage({ type: 'error', text: 'Full name is required.' });
      return;
    }
    if (cleanBio.length > BIO_MAX) {
      setSaveMessage({ type: 'error', text: `Bio must be ${BIO_MAX} characters or fewer.` });
      return;
    }

    const currentName = (user?.fullName || user?.name || '').trim();
    const currentBio = (user?.bio || '').trim();
    const nameChanged = cleanName !== currentName;
    const bioChanged = cleanBio !== currentBio;

    if (!pendingFile && !removePhoto && !nameChanged && !bioChanged) {
      resetEditState();
      return;
    }

    setSaving(true);
    setSaveMessage({ type: '', text: '' });

    try {
      if (pendingFile) {
        const uploaded = await authApi.uploadProfileAvatar(pendingFile);
        updateUser(uploaded);
      } else if (removePhoto) {
        const removed = await authApi.removeProfileAvatar();
        updateUser(removed);
      }

      if (nameChanged || bioChanged) {
        const updated = await authApi.updateProfile({ fullName: cleanName, bio: cleanBio });
        updateUser(updated);
      }

      resetEditState();
      setSaveMessage({ type: 'success', text: 'Profile updated. Your changes are live.' });
    } catch (err) {
      setSaveMessage({
        type: 'error',
        text: err.response?.data?.message || err.response?.data?.error || 'Could not update your profile. Please try again.',
      });
    } finally {
      setSaving(false);
    }
  };

  if (requiresAuth) {
    return (
      <div className="kx-profile-page">
        <div className="kx-profile-gate">
          <span className="kx-profile-gate-mark"><UserAvatar name="Keryss" size={42} alt="" /></span>
          <h1>Sign in to view your profile</h1>
          <p>Edit your photo and bio, and keep your stories and saved reads in one place.</p>
          <div className="kx-profile-gate-actions">
            <Link to="/login" className="kx-btn kx-btn-primary">Go to Login</Link>
            <Link to="/register" className="kx-btn kx-btn-secondary">Create account</Link>
          </div>
        </div>
      </div>
    );
  }

  if ((authLoading && !hasRouteUsername) || (loading && !profile && !profileMissing)) {
    return (
      <div className="kx-profile-page">
        <div className="kx-profile-loading" role="status">
          <Loader2 size={22} className="animate-spin" />
          <span>Loading profile...</span>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="kx-profile-page">
        <div className="kx-profile-gate">
          <span className="kx-profile-gate-mark">
            {profileMissing ? <AlertCircle size={26} /> : <Loader2 size={26} />}
          </span>
          <h1>{profileMissing ? 'Profile not found' : 'Could not load profile'}</h1>
          <p>
            {profileMissing
              ? `We could not find an account for @${routeUsername || 'this user'}.`
              : (loadError || 'Please try again in a moment.')}
          </p>
          <div className="kx-profile-gate-actions">
            {!profileMissing && (
              <button type="button" className="kx-btn kx-btn-primary" onClick={fetchData}>
                Try again
              </button>
            )}
            <Link to="/explore" className="kx-btn kx-btn-secondary">Explore stories</Link>
          </div>
        </div>
      </div>
    );
  }

  const displayName = profile.fullName || profile.name || profile.username || 'Reader';
  const bioText = (profile.bio || '').trim();
  const joined = formatJoinedDate(profile.createdAt);
  const storyCount = publishedStories.length;
  const editPhotoSrc = previewUrl || (removePhoto ? '' : profile.avatarUrl);
  const renderedList = activeTab === 'saved' ? bookmarks : activeTab === 'liked' ? likedBlogs : activeTab === 'commented' ? commentedBlogs : blogs;
  const selectTab = (tab) => { setActiveTab(tab); if (isSelf) setSearchParams(tab === 'stories' ? {} : { tab }); };
  const storiesError = activeTab === 'stories' && isSelf && loadError && blogs.length === 0;

  return (
    <div className="kx-profile-page">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="kx-profile-file-input"
        onChange={handleFileChange}
        tabIndex={-1}
        aria-hidden="true"
      />

      <header className="kx-profile-card">
        <div className="kx-profile-top">
          <div className="kx-profile-photo-col">
            <div className="kx-profile-photo-ring">
              <UserAvatar
                src={profile.avatarUrl}
                name={displayName}
                size={144}
                className="kx-profile-photo"
                alt={`${displayName}'s profile photo`}
              />
            </div>
            {isSelf && (
              <button
                type="button"
                className="kx-profile-photo-btn"
                onClick={() => startEditing(true)}
                aria-label="Change profile photo"
                title="Change profile photo"
              >
                <Camera size={16} />
              </button>
            )}
          </div>

          <div className="kx-profile-main">
            <div className="kx-profile-head">
              <h1 className="kx-profile-username">@{profile.username || 'user'}</h1>
              <div className="kx-profile-actions">
                {isSelf ? (
                  <>
                    <button
                      type="button"
                      className="kx-btn kx-btn-secondary kx-profile-btn"
                      onClick={() => startEditing(false)}
                    >
                      <Pencil size={15} />
                      <span>Edit profile</span>
                    </button>
                    <Link to="/write" className="kx-btn kx-btn-primary kx-profile-btn">
                      <PenSquare size={15} />
                      <span>Write a story</span>
                    </Link>
                  </>
                ) : (
                  <Link to="/explore" className="kx-btn kx-btn-secondary kx-profile-btn">
                    Explore stories
                  </Link>
                )}
              </div>
            </div>

            <div className="kx-profile-stats" aria-label="Profile stats">
              <div className="kx-profile-stat">
                <strong>{formatCount(storyCount)}</strong>
                <span>stories</span>
              </div>
              <div className="kx-profile-stat">
                <strong>{formatCount(totalViews)}</strong>
                <span>views</span>
              </div>
              <div className="kx-profile-stat">
                <strong>{formatCount(totalLikes)}</strong>
                <span>likes</span>
              </div>
            </div>
          </div>

          <div className="kx-profile-bio">
            <p className="kx-profile-fullname">{displayName}</p>
            {bioText ? (
              <p className="kx-profile-bio-text">{bioText}</p>
            ) : (
              <p className="kx-profile-bio-text kx-profile-bio-text--empty">
                {isSelf
                  ? 'No bio yet. Tap Edit profile to add one.'
                  : 'This writer has not added a bio yet.'}
              </p>
            )}
            <div className="kx-profile-meta">
              {joined && (
                <span>
                  <Calendar size={13} />
                  Joined {joined}
                </span>
              )}
              {isSelf && profile.email && (
                <span>
                  <Mail size={13} />
                  {profile.email}
                </span>
              )}
            </div>
          </div>
        </div>
      </header>

      {saveMessage.text && (
        <div
          className={`kx-profile-notice kx-profile-notice--${saveMessage.type}`}
          role={saveMessage.type === 'error' ? 'alert' : 'status'}
        >
          {saveMessage.type === 'error' ? <AlertCircle size={16} /> : <CheckCircle2 size={16} />}
          <span>{saveMessage.text}</span>
          <button
            type="button"
            className="kx-profile-notice-close"
            onClick={() => setSaveMessage({ type: '', text: '' })}
            aria-label="Dismiss message"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {isSelf && editing && (
        <form className="kx-profile-edit" onSubmit={handleSaveProfile} noValidate>
          <div className="kx-profile-edit-head">
            <div>
              <h2>Edit profile</h2>
              <p>Update your photo and the public details readers see next to your stories.</p>
            </div>
            <button
              type="button"
              className="kx-profile-icon-close"
              onClick={() => {
                resetEditState();
                setSaveMessage({ type: '', text: '' });
              }}
              aria-label="Close editor"
              disabled={saving}
            >
              <X size={18} />
            </button>
          </div>

          <div className="kx-profile-edit-grid">
            <div className="kx-profile-edit-photo">
              <div className="kx-profile-edit-preview">
                <UserAvatar
                  src={editPhotoSrc}
                  name={displayName || fullName || profile.username}
                  size={112}
                  alt="Profile photo preview"
                />
              </div>
              <div className="kx-profile-edit-photo-actions">
                <button
                  type="button"
                  className="kx-btn kx-btn-secondary kx-btn-sm"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={saving}
                >
                  <Camera size={14} />
                  <span>{editPhotoSrc ? 'Change photo' : 'Add photo'}</span>
                </button>
                {editPhotoSrc && (
                  <button
                    type="button"
                    className="kx-profile-remove-btn"
                    onClick={handleRemovePhoto}
                    disabled={saving}
                  >
                    <Trash2 size={14} />
                    <span>Remove</span>
                  </button>
                )}
              </div>
              <p className="kx-profile-hint">JPG, PNG or WEBP. Up to 2 MB.</p>
              {photoError && (
                <p className="kx-profile-field-error" role="alert">{photoError}</p>
              )}
              {pendingFile && !photoError && (
                <p className="kx-profile-hint kx-profile-hint--selected">
                  Selected: {pendingFile.name}
                </p>
              )}
            </div>

            <div className="kx-profile-edit-fields">
              <div className="kx-profile-field">
                <label htmlFor="profile-fullname">Full name</label>
                <input
                  id="profile-fullname"
                  type="text"
                  className="kx-profile-input"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  maxLength={80}
                  placeholder="Your name"
                  autoComplete="name"
                  required
                />
              </div>

              <div className="kx-profile-field">
                <div className="kx-profile-field-label-row">
                  <label htmlFor="profile-bio">Bio</label>
                  <span className={`kx-profile-counter ${bio.length > BIO_MAX ? 'is-over' : ''}`}>
                    {bio.length}/{BIO_MAX}
                  </span>
                </div>
                <textarea
                  id="profile-bio"
                  rows="4"
                  className="kx-profile-input kx-profile-textarea"
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  maxLength={BIO_MAX}
                  placeholder="What do you write about? Add a short bio readers will see on your profile."
                />
              </div>

              <div className="kx-profile-edit-row">
                <div className="kx-profile-field">
                  <label htmlFor="profile-username">Username</label>
                  <input
                    id="profile-username"
                    type="text"
                    className="kx-profile-input"
                    value={`@${profile.username || ''}`}
                    readOnly
                    disabled
                  />
                </div>
                {profile.email && (
                  <div className="kx-profile-field">
                    <label htmlFor="profile-email">Email</label>
                    <input
                      id="profile-email"
                      type="email"
                      className="kx-profile-input"
                      value={profile.email}
                      readOnly
                      disabled
                    />
                  </div>
                )}
              </div>
              <p className="kx-profile-hint">
                Your username stays the same on every story. Email is only visible to you.
              </p>
            </div>
          </div>

          <div className="kx-profile-edit-footer">
            <button
              type="button"
              className="kx-btn kx-btn-secondary"
              onClick={() => {
                resetEditState();
                setSaveMessage({ type: '', text: '' });
              }}
              disabled={saving}
            >
              Cancel
            </button>
            <button type="submit" className="kx-btn kx-btn-primary" disabled={saving}>
              {saving ? <Loader2 size={15} className="animate-spin" /> : <CheckCircle2 size={15} />}
              <span>{saving ? 'Saving...' : 'Save changes'}</span>
            </button>
          </div>
        </form>
      )}

      <nav className="kx-profile-tabs" aria-label="Profile content">
        <button type="button" className={`kx-profile-tab ${activeTab === 'stories' ? 'is-active' : ''}`} onClick={() => selectTab('stories')}>
          <FileText size={15} />
          <span>{isSelf ? `My stories (${blogs.length})` : `Stories (${blogs.length})`}</span>
        </button>
        {isSelf && (
          <>
            <button type="button" className={`kx-profile-tab ${activeTab === 'saved' ? 'is-active' : ''}`} onClick={() => selectTab('saved')}>
              <Bookmark size={15} />
              <span>Saved ({bookmarks.length})</span>
            </button>
            <button type="button" className={`kx-profile-tab ${activeTab === 'liked' ? 'is-active' : ''}`} onClick={() => selectTab('liked')}>
              <Heart size={15} />
              <span>Liked ({likedBlogs.length})</span>
            </button>
            <button type="button" className={`kx-profile-tab ${activeTab === 'commented' ? 'is-active' : ''}`} onClick={() => selectTab('commented')}>
              <MessageSquare size={15} />
              <span>Commented ({commentedBlogs.length})</span>
            </button>
          </>
        )}
      </nav>

      <section className="kx-profile-content" aria-live="polite">
        {loading ? (
          <div className="kx-profile-loading">
            <Loader2 size={20} className="animate-spin" />
            <span>Loading {activeTab === 'saved' ? 'saved stories' : activeTab === 'liked' ? 'liked stories' : activeTab === 'commented' ? 'commented stories' : 'stories'}...</span>
          </div>
        ) : storiesError ? (
          <div className="kx-profile-empty">
            <AlertCircle size={24} />
            <h3>Could not load stories</h3>
            <p>{loadError}</p>
            <button type="button" className="kx-btn kx-btn-primary" onClick={fetchData}>Try again</button>
          </div>
        ) : renderedList.length === 0 ? (
          activeTab === 'saved' ? (
            <div className="kx-profile-empty">
              <Bookmark size={24} />
              <h3>Nothing saved yet</h3>
              <p>Tap the bookmark icon on any story to keep it here for later.</p>
              <Link to="/explore" className="kx-btn kx-btn-primary">Explore stories</Link>
            </div>
          ) : activeTab === 'liked' ? (
            <div className="kx-profile-empty">
              <Heart size={24} />
              <h3>No liked articles yet</h3>
              <p>Stories you like will appear here.</p>
              <Link to="/explore" className="kx-btn kx-btn-primary">Explore stories</Link>
            </div>
          ) : activeTab === 'commented' ? (
            <div className="kx-profile-empty">
              <MessageSquare size={24} />
              <h3>No commented articles yet</h3>
              <p>Stories you comment on will appear here.</p>
              <Link to="/explore" className="kx-btn kx-btn-primary">Explore stories</Link>
            </div>
          ) : isSelf ? (
            <div className="kx-profile-empty">
              <FileText size={24} />
              <h3>No stories yet</h3>
              <p>Your published and draft stories will appear here once you start writing.</p>
              <Link to="/write" className="kx-btn kx-btn-primary"><PenSquare size={15} /><span>Write your first story</span></Link>
            </div>
          ) : (
            <div className="kx-profile-empty">
              <FileText size={24} />
              <h3>No stories published yet</h3>
              <p>{displayName} has not published anything yet. Check back soon.</p>
              <Link to="/explore" className="kx-btn kx-btn-primary">Explore other stories</Link>
            </div>
          )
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
