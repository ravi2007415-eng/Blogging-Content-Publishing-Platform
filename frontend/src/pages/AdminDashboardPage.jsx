import React, { useState, useEffect, useContext, useCallback } from 'react';
import { AuthContext } from '../context/AuthContext';
import { CategoryContext } from '../context/CategoryContext';
import { NotificationContext } from '../context/NotificationContext';
import { blogApi } from '../api/blogApi';
import { eventApi } from '../api/eventApi';
import { adminApi } from '../api/adminApi';
import { DashboardLayout } from '../components/DashboardLayout';
import {
  Shield, Layers, Users, FileText, Plus, Trash2, Send, CheckCircle2, AlertCircle, Loader2, RefreshCw
} from 'lucide-react';

const getErrorMessage = (err, fallback) =>
  err?.response?.data?.message || err?.response?.data?.error || err?.message || fallback;

export const AdminDashboardPage = () => {
  const { user } = useContext(AuthContext);
  const { categories, addCategory, addSubCategory, deleteCategory, deleteSubCategory } = useContext(CategoryContext);
  const { broadcastAnnouncement } = useContext(NotificationContext);

  const [activeTab, setActiveTab] = useState('categories'); // 'categories', 'users', 'content', 'broadcast'
  const [stats, setStats] = useState(null);
  const [usersList, setUsersList] = useState([]);
  const [blogsList, setBlogsList] = useState([]);
  const [eventsList, setEventsList] = useState([]);

  const [usersLoading, setUsersLoading] = useState(false);
  const [contentLoading, setContentLoading] = useState(false);
  const [usersMessage, setUsersMessage] = useState({ type: '', text: '' });
  const [contentMessage, setContentMessage] = useState({ type: '', text: '' });
  const [catMessage, setCatMessage] = useState({ type: '', text: '' });
  const [catBusy, setCatBusy] = useState(false);
  const [busyUserId, setBusyUserId] = useState(null);
  const [busyBlogId, setBusyBlogId] = useState(null);
  const [busyEventId, setBusyEventId] = useState(null);

  const fetchStats = useCallback(async () => {
    try {
      const data = await adminApi.getStats();
      setStats(data || null);
    } catch (err) {
      console.warn('Failed to load admin stats:', getErrorMessage(err, ''));
    }
  }, []);

  const fetchUsers = useCallback(async () => {
    setUsersLoading(true);
    try {
      const data = await adminApi.getUsers();
      setUsersList(data);
    } catch (err) {
      setUsersList([]);
      setUsersMessage({ type: 'error', text: getErrorMessage(err, 'Failed to load users.') });
    } finally {
      setUsersLoading(false);
    }
  }, []);

  const fetchContent = useCallback(async () => {
    setContentLoading(true);
    try {
      const res = await blogApi.getBlogs(0, 100);
      const data = res?.content || (Array.isArray(res) ? res : []);
      setBlogsList(data);
    } catch (err) {
      setBlogsList([]);
      setContentMessage({ type: 'error', text: getErrorMessage(err, 'Failed to load articles.') });
    }

    try {
      const events = await eventApi.getEvents();
      setEventsList(events);
    } catch (err) {
      setEventsList([]);
      setContentMessage({ type: 'error', text: getErrorMessage(err, 'Failed to load events.') });
    } finally {
      setContentLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
    fetchUsers();
    fetchContent();
  }, [fetchStats, fetchUsers, fetchContent]);

  // New Category Form State
  const [newCatName, setNewCatName] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');

  // New Sub-Category Form State
  const [selectedParentId, setSelectedParentId] = useState('');
  const [newSubName, setNewSubName] = useState('');
  const [newSubDesc, setNewSubDesc] = useState('');

  // Broadcast Message Form State
  const [broadcastText, setBroadcastText] = useState('');
  const [broadcastSuccess, setBroadcastSuccess] = useState('');

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    if (!newCatName.trim() || catBusy) return;
    setCatBusy(true);
    setCatMessage({ type: '', text: '' });
    try {
      await addCategory({ name: newCatName.trim(), description: newCatDesc.trim() });
      setNewCatName('');
      setNewCatDesc('');
      setCatMessage({ type: 'success', text: 'Category created successfully.' });
      fetchStats();
    } catch (err) {
      setCatMessage({ type: 'error', text: getErrorMessage(err, 'Failed to create category.') });
    } finally {
      setCatBusy(false);
    }
  };

  const handleDeleteCategory = async (cat) => {
    if (!window.confirm(`Delete category "${cat.name}" and all its sub-categories?`)) return;
    setCatBusy(true);
    setCatMessage({ type: '', text: '' });
    try {
      await deleteCategory(cat.id);
      setCatMessage({ type: 'success', text: `Category "${cat.name}" deleted.` });
      if (String(selectedParentId) === String(cat.id)) setSelectedParentId('');
      fetchStats();
    } catch (err) {
      setCatMessage({ type: 'error', text: getErrorMessage(err, 'Failed to delete category.') });
    } finally {
      setCatBusy(false);
    }
  };

  const handleCreateSubCategory = async (e) => {
    e.preventDefault();
    if (!selectedParentId || !newSubName.trim() || catBusy) return;
    setCatBusy(true);
    setCatMessage({ type: '', text: '' });
    try {
      await addSubCategory(selectedParentId, { name: newSubName.trim(), description: newSubDesc.trim() });
      setNewSubName('');
      setNewSubDesc('');
      setCatMessage({ type: 'success', text: 'Sub-category added successfully.' });
    } catch (err) {
      setCatMessage({ type: 'error', text: getErrorMessage(err, 'Failed to add sub-category.') });
    } finally {
      setCatBusy(false);
    }
  };

  const handleDeleteSubCategory = async (catId, subId, subName) => {
    if (!window.confirm(`Remove sub-category "${subName}"?`)) return;
    setCatBusy(true);
    setCatMessage({ type: '', text: '' });
    try {
      await deleteSubCategory(catId, subId);
      setCatMessage({ type: 'success', text: `Sub-category "${subName}" removed.` });
    } catch (err) {
      setCatMessage({ type: 'error', text: getErrorMessage(err, 'Failed to remove sub-category.') });
    } finally {
      setCatBusy(false);
    }
  };

  const handleRoleChange = async (targetUser, newRole) => {
    if (newRole === targetUser.role || busyUserId) return;
    setBusyUserId(targetUser.id);
    setUsersMessage({ type: '', text: '' });
    try {
      const updated = await adminApi.updateUserRole(targetUser.id, newRole);
      setUsersList((prev) => prev.map((u) => (u.id === targetUser.id ? { ...u, ...updated } : u)));
      setUsersMessage({ type: 'success', text: `${targetUser.username} role updated to ${newRole}.` });
    } catch (err) {
      setUsersMessage({ type: 'error', text: getErrorMessage(err, 'Failed to update role.') });
    } finally {
      setBusyUserId(null);
    }
  };

  const handleToggleUserStatus = async (targetUser) => {
    if (busyUserId) return;
    setBusyUserId(targetUser.id);
    setUsersMessage({ type: '', text: '' });
    try {
      const nextEnabled = !targetUser.enabled;
      const updated = await adminApi.updateUserStatus(targetUser.id, nextEnabled);
      setUsersList((prev) => prev.map((u) => (u.id === targetUser.id ? { ...u, ...updated } : u)));
      setUsersMessage({
        type: 'success',
        text: `${targetUser.username} ${nextEnabled ? 're-activated' : 'suspended'}.`,
      });
    } catch (err) {
      setUsersMessage({ type: 'error', text: getErrorMessage(err, 'Failed to update user status.') });
    } finally {
      setBusyUserId(null);
    }
  };

  const handleDeleteUser = async (targetUser) => {
    if (busyUserId) return;
    if (!window.confirm(`Delete user "${targetUser.username}" along with their articles, comments, likes and bookmarks?`)) return;
    setBusyUserId(targetUser.id);
    setUsersMessage({ type: '', text: '' });
    try {
      await adminApi.deleteUser(targetUser.id);
      setUsersList((prev) => prev.filter((u) => u.id !== targetUser.id));
      setUsersMessage({ type: 'success', text: `User "${targetUser.username}" deleted.` });
      fetchStats();
    } catch (err) {
      setUsersMessage({ type: 'error', text: getErrorMessage(err, 'Failed to delete user.') });
    } finally {
      setBusyUserId(null);
    }
  };

  const handleDeleteBlog = async (blog) => {
    if (busyBlogId) return;
    if (!window.confirm(`Delete article "${blog.title}"? This cannot be undone.`)) return;
    setBusyBlogId(blog.id);
    setContentMessage({ type: '', text: '' });
    try {
      await adminApi.deleteBlog(blog.id);
      setBlogsList((prev) => prev.filter((b) => b.id !== blog.id));
      setContentMessage({ type: 'success', text: `Article "${blog.title}" deleted.` });
      fetchStats();
    } catch (err) {
      setContentMessage({ type: 'error', text: getErrorMessage(err, 'Failed to delete article.') });
    } finally {
      setBusyBlogId(null);
    }
  };

  const handleDeleteEvent = async (event) => {
    if (busyEventId) return;
    if (!window.confirm(`Delete event "${event.title}"?`)) return;
    setBusyEventId(event.id);
    setContentMessage({ type: '', text: '' });
    try {
      await eventApi.deleteEvent(event.id);
      setEventsList((prev) => prev.filter((ev) => ev.id !== event.id));
      setContentMessage({ type: 'success', text: `Event "${event.title}" deleted.` });
      fetchStats();
    } catch (err) {
      setContentMessage({ type: 'error', text: getErrorMessage(err, 'Failed to delete event.') });
    } finally {
      setBusyEventId(null);
    }
  };

  const handleSendBroadcast = (e) => {
    e.preventDefault();
    if (!broadcastText.trim()) return;
    broadcastAnnouncement(broadcastText.trim());
    setBroadcastSuccess('Real-time announcement broadcasted to all active user sessions!');
    setBroadcastText('');
    setTimeout(() => setBroadcastSuccess(''), 4000);
  };

  const navItems = [
    { id: 'categories', label: 'Categories', icon: Layers },
    { id: 'users', label: 'Users & Authors', icon: Users, count: usersList.length },
    { id: 'content', label: 'Content & Events', icon: FileText, count: blogsList.length + eventsList.length },
    { id: 'broadcast', label: 'Broadcast', icon: Send },
  ];

  const statCards = [
    { key: 'totalUsers', label: 'Total Users' },
    { key: 'totalAuthors', label: 'Authors' },
    { key: 'totalBlogs', label: 'Articles' },
    { key: 'totalComments', label: 'Comments' },
    { key: 'totalLikes', label: 'Likes' },
    { key: 'totalEvents', label: 'Events' },
    { key: 'totalCategories', label: 'Categories' },
    { key: 'totalNews', label: 'News Stories' },
  ];

  const messageBox = (message, onClose) => {
    if (!message?.text) return null;
    const isError = message.type === 'error';
    return (
      <div
        style={{
          padding: '12px',
          marginBottom: '16px',
          borderRadius: '8px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '10px',
          fontSize: '13px',
          background: isError ? '#fef2f2' : '#edfaef',
          border: `1px solid ${isError ? '#fecaca' : '#b8e6bf'}`,
          color: isError ? '#b91c1c' : '#0a6b1f',
        }}
      >
        <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {isError ? <AlertCircle size={16} /> : <CheckCircle2 size={16} />}
          <span>{message.text}</span>
        </span>
        {onClose && (
          <button type="button" onClick={onClose} className="text-xs font-bold underline" style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit' }}>
            Dismiss
          </button>
        )}
      </div>
    );
  };

  return (
    <div className="page-container admin-dashboard-page">
      <DashboardLayout
        eyebrow="Admin Command Center"
        title="Platform Taxonomy & Moderation"
        subtitle="Manage dynamic categories, sub-categories, user roles, content moderation, and dispatch real-time broadcast announcements."
        icon={Shield}
        navItems={navItems}
        activeTab={activeTab}
        onTabChange={setActiveTab}
      >
        {/* PLATFORM STATS */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
          {statCards.map((card) => (
            <div key={card.key} className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">{card.label}</p>
              <p className="text-2xl font-extrabold text-slate-900 mt-1">
                {stats && stats[card.key] !== undefined ? stats[card.key] : '—'}
              </p>
            </div>
          ))}
        </div>

        {/* TAB 1: CATEGORY & SUB-CATEGORY MANAGER */}
        {activeTab === 'categories' && (
          <div className="wpc-grid wpc-grid-2">

            {/* Create Category & Sub-Category Forms */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

              <div className="wpc-card">
                <h3 className="wpc-card-title">
                  <Plus size={16} className="text-blue" />
                  <span>Add Main Category</span>
                </h3>
                {messageBox(catMessage, () => setCatMessage({ type: '', text: '' }))}
                <form onSubmit={handleCreateCategory} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  <div>
                    <label className="form-label">Category Name</label>
                    <input
                      type="text"
                      className="input-field"
                      placeholder="e.g. Esports, Science..."
                      value={newCatName}
                      onChange={(e) => setNewCatName(e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <label className="form-label">Description</label>
                    <textarea
                      className="input-field"
                      rows="2"
                      placeholder="Brief description of the category..."
                      value={newCatDesc}
                      onChange={(e) => setNewCatDesc(e.target.value)}
                    />
                  </div>
                  <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={catBusy}>
                    {catBusy ? 'Saving...' : 'Create Main Category'}
                  </button>
                </form>
              </div>

              <div className="wpc-card">
                <h3 className="wpc-card-title">
                  <Plus size={16} className="text-pink-wpc" />
                  <span>Add Sub-Category</span>
                </h3>
                <form onSubmit={handleCreateSubCategory} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  <div>
                    <label className="form-label">Parent Main Category</label>
                    <select
                      className="input-field"
                      value={selectedParentId}
                      onChange={(e) => setSelectedParentId(e.target.value)}
                      required
                    >
                      <option value="">Select Parent Category...</option>
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="form-label">Sub-Category Name</label>
                    <input
                      type="text"
                      className="input-field"
                      placeholder="e.g. Volleyball, AI & ML, Stand-up..."
                      value={newSubName}
                      onChange={(e) => setNewSubName(e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <label className="form-label">Description</label>
                    <textarea
                      className="input-field"
                      rows="2"
                      placeholder="Sub-category description..."
                      value={newSubDesc}
                      onChange={(e) => setNewSubDesc(e.target.value)}
                    />
                  </div>
                  <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={catBusy}>
                    {catBusy ? 'Saving...' : 'Add Sub-Category'}
                  </button>
                </form>
              </div>

            </div>

            {/* Active Categories Tree View */}
            <div className="wpc-card">
              <h3 className="wpc-card-title" style={{ justifyContent: 'space-between' }}>
                <span>Active Category &amp; Sub-Category Tree</span>
                <span className="badge badge-cyan">{categories.length} Main Categories</span>
              </h3>

              <div>
                {categories.length === 0 && (
                  <p className="text-sm text-slate-500 py-4 text-center">No categories found. Create your first main category.</p>
                )}
                {categories.map((cat) => (
                  <div key={cat.id} className="wpc-row">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div>
                        <h4 style={{ fontWeight: 700, fontSize: '15px', display: 'flex', alignItems: 'center', gap: '8px' }} className="text-heading">
                          <span>{cat.name}</span>
                          <span style={{ fontSize: '11px', fontWeight: 400 }} className="text-muted-wpc">(/category/{cat.slug})</span>
                        </h4>
                        <p style={{ fontSize: '12px', marginTop: '4px' }} className="text-muted-wpc">{cat.description}</p>
                      </div>
                      <button
                        onClick={() => handleDeleteCategory(cat)}
                        className="btn-icon"
                        title="Delete Category"
                        disabled={catBusy}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '12px', paddingTop: '12px', borderTop: '1px solid var(--wpc-border)' }}>
                      <span style={{ fontSize: '12px', fontWeight: 600, alignSelf: 'center', marginRight: '4px' }} className="text-pink-wpc">Sub-Categories:</span>
                      {(cat.subCategories || []).length === 0 ? (
                        <span style={{ fontSize: '12px', fontStyle: 'italic' }} className="text-muted-wpc">No sub-categories yet.</span>
                      ) : (
                        cat.subCategories.map((sub) => (
                          <div key={sub.id} className="wpc-subcat-chip">
                            <span>{sub.name}</span>
                            <button
                              onClick={() => handleDeleteSubCategory(cat.id, sub.id, sub.name)}
                              title="Remove Sub-Category"
                              disabled={catBusy}
                            >
                              ×
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                ))}
              </div>

            </div>

          </div>
        )}

        {/* TAB 2: USERS & AUTHORS MANAGER */}
        {activeTab === 'users' && (
          <div className="wpc-card">
            <h3 className="wpc-card-title" style={{ justifyContent: 'space-between' }}>
              <span>Manage Platform Users &amp; Roles</span>
              <button type="button" onClick={fetchUsers} className="btn btn-xs btn-outline inline-flex items-center gap-1.5">
                <RefreshCw size={12} className={usersLoading ? 'animate-spin' : ''} />
                <span>Refresh</span>
              </button>
            </h3>
            {messageBox(usersMessage, () => setUsersMessage({ type: '', text: '' }))}

            {usersLoading ? (
              <div className="py-10 flex items-center justify-center gap-2 text-sm text-slate-500">
                <Loader2 size={18} className="animate-spin" />
                <span>Loading users...</span>
              </div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>User</th>
                      <th>Email</th>
                      <th>Role</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {usersList.length === 0 && (
                      <tr>
                        <td colSpan="5" style={{ textAlign: 'center' }}>No users found.</td>
                      </tr>
                    )}
                    {usersList.map((u) => {
                      const isSelf = user && String(user.id) === String(u.id);
                      const isBusy = busyUserId === u.id;
                      return (
                        <tr key={u.id}>
                          <td style={{ fontWeight: 600 }}>
                            {u.fullName || u.username}
                            {isSelf && <span className="badge badge-secondary" style={{ marginLeft: '8px' }}>You</span>}
                            <div className="text-muted-wpc" style={{ fontSize: '11px', fontWeight: 400 }}>@{u.username}</div>
                          </td>
                          <td className="text-muted-wpc">{u.email}</td>
                          <td>
                            <select
                              className="input-field text-xs py-1.5"
                              value={u.role}
                              onChange={(e) => handleRoleChange(u, e.target.value)}
                              disabled={isSelf || isBusy}
                              aria-label={`Role for ${u.username}`}
                            >
                              <option value="ROLE_USER">ROLE_USER</option>
                              <option value="ROLE_AUTHOR">ROLE_AUTHOR</option>
                              <option value="ROLE_ADMIN">ROLE_ADMIN</option>
                            </select>
                          </td>
                          <td>
                            <span className={`badge ${u.enabled ? 'badge-success' : 'badge-pink'}`}>
                              {u.enabled ? 'ACTIVE' : 'SUSPENDED'}
                            </span>
                          </td>
                          <td>
                            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                              <button
                                type="button"
                                onClick={() => handleToggleUserStatus(u)}
                                className="btn btn-xs btn-outline"
                                disabled={isSelf || isBusy}
                              >
                                {isBusy ? '...' : u.enabled ? 'Suspend' : 'Activate'}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteUser(u)}
                                className="btn btn-xs btn-outline text-rose-600"
                                disabled={isSelf || isBusy}
                                title={isSelf ? 'You cannot delete your own account' : 'Delete user'}
                              >
                                <Trash2 size={12} />
                                <span>Delete</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: CONTENT & EVENTS MODERATION */}
        {activeTab === 'content' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {messageBox(contentMessage, () => setContentMessage({ type: '', text: '' }))}

            <div className="wpc-card">
              <h3 className="wpc-card-title" style={{ justifyContent: 'space-between' }}>
                <span>Published Articles Moderation ({blogsList.length})</span>
                <button type="button" onClick={fetchContent} className="btn btn-xs btn-outline inline-flex items-center gap-1.5">
                  <RefreshCw size={12} className={contentLoading ? 'animate-spin' : ''} />
                  <span>Refresh</span>
                </button>
              </h3>
              {contentLoading ? (
                <div className="py-8 flex items-center justify-center gap-2 text-sm text-slate-500">
                  <Loader2 size={18} className="animate-spin" />
                  <span>Loading content...</span>
                </div>
              ) : blogsList.length === 0 ? (
                <p className="text-sm text-slate-500 py-4 text-center">No published articles found.</p>
              ) : (
                <div>
                  {blogsList.map((blog) => (
                    <div key={blog.id} className="wpc-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
                      <div>
                        <h4 style={{ fontWeight: 700, fontSize: '14px' }} className="text-heading">{blog.title}</h4>
                        <p style={{ fontSize: '12px' }} className="text-muted-wpc">
                          {blog.category?.name} → {blog.subCategoryName || 'General'} | By {blog.author?.fullName || blog.author?.name || blog.author?.username || 'Author'}
                        </p>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 }}>
                        <span className="badge badge-success">{blog.status || 'PUBLISHED'}</span>
                        <button
                          type="button"
                          onClick={() => handleDeleteBlog(blog)}
                          className="btn-icon"
                          title="Delete article"
                          disabled={busyBlogId === blog.id}
                        >
                          {busyBlogId === blog.id ? <Loader2 size={15} className="animate-spin" /> : <Trash2 size={15} />}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="wpc-card">
              <h3 className="wpc-card-title">Upcoming Events Moderation ({eventsList.length})</h3>
              {eventsList.length === 0 ? (
                <p className="text-sm text-slate-500 py-4 text-center">No events scheduled yet.</p>
              ) : (
                <div>
                  {eventsList.map((event) => (
                    <div key={event.id} className="wpc-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
                      <div>
                        <h4 style={{ fontWeight: 700, fontSize: '14px' }} className="text-heading">{event.title}</h4>
                        <p style={{ fontSize: '12px' }} className="text-muted-wpc">
                          {event.categoryName} → {event.subCategoryName} | {event.eventDate} @ {event.location}
                        </p>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 }}>
                        <span className="badge badge-pink">{event.status || 'UPCOMING'}</span>
                        <button
                          type="button"
                          onClick={() => handleDeleteEvent(event)}
                          className="btn-icon"
                          title="Delete event"
                          disabled={busyEventId === event.id}
                        >
                          {busyEventId === event.id ? <Loader2 size={15} className="animate-spin" /> : <Trash2 size={15} />}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 4: REAL-TIME BROADCAST */}
        {activeTab === 'broadcast' && (
          <div className="wpc-card" style={{ maxWidth: '640px', margin: '0 auto' }}>
            <h3 className="wpc-card-title">
              <Send size={16} className="text-pink-wpc" />
              <span>Dispatch Real-Time Broadcast Alert</span>
            </h3>
            <p style={{ fontSize: '13px', marginBottom: '16px' }} className="text-muted-wpc">
              Send an instant notification popup to all active users viewing the Keryx platform.
            </p>

            {broadcastSuccess && (
              <div style={{ padding: '12px', marginBottom: '16px', borderRadius: '6px', background: '#edfaef', border: '1px solid #b8e6bf', color: '#0a6b1f', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <CheckCircle2 size={16} />
                <span>{broadcastSuccess}</span>
              </div>
            )}

            <form onSubmit={handleSendBroadcast} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label className="form-label">Broadcast Message</label>
                <textarea
                  className="input-field"
                  rows="4"
                  placeholder="e.g. Breaking Update: Live finals starting now in Volleyball section..."
                  value={broadcastText}
                  onChange={(e) => setBroadcastText(e.target.value)}
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}>
                <Send size={16} />
                <span>Broadcast Alert Now</span>
              </button>
            </form>
          </div>
        )}
      </DashboardLayout>
    </div>
  );
};

export default AdminDashboardPage;
