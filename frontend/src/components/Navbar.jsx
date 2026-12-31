import React, { useState, useContext, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { ThemeContext } from '../context/ThemeContext';
import { NotificationContext } from '../context/NotificationContext';
import { CategoryContext } from '../context/CategoryContext';
import { formatDate } from '../utils/helpers';
import {
  Bell, User, LogOut, Search, Menu, X, ChevronDown, PenSquare, Shield, Bookmark, Settings, Moon, Sun, Lock, Globe
} from 'lucide-react';
import { SpeedMonogram } from './SpeedMonogram';
import { UserAvatar } from './UserAvatar';

export const Navbar = ({ searchQuery, setSearchQuery }) => {
  const { user, isAuthenticated, logout } = useContext(AuthContext);
  const { theme, toggleTheme, accountType, setAccountType } = useContext(ThemeContext);
  const { notifications, unreadCount, markRead, markAllRead } = useContext(NotificationContext);
  const { categories } = useContext(CategoryContext);
  const navigate = useNavigate();
  const location = useLocation();
  const navContainerRef = useRef(null);
  const [localSearch, setLocalSearch] = useState(searchQuery || '');

  const [catDropdownOpen, setCatDropdownOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const notifRef = useRef(null);
  const userMenuRef = useRef(null);
  const settingsRef = useRef(null);
  const headerRef = useRef(null);

  useEffect(() => {
    setLocalSearch(searchQuery || '');
  }, [searchQuery]);

  useEffect(() => {
    const syncHeaderHeight = () => {
      const h = headerRef.current?.offsetHeight || 68;
      document.documentElement.style.setProperty('--header-height', `${h}px`);
    };
    syncHeaderHeight();
    window.addEventListener('resize', syncHeaderHeight);
    return () => window.removeEventListener('resize', syncHeaderHeight);
  }, [user, isAuthenticated]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key !== 'Escape') return;
      setCatDropdownOpen(false);
      setUserDropdownOpen(false);
      setNotifOpen(false);
      setSettingsOpen(false);
      setMobileMenuOpen(false);
    };
    const onClickOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) setUserDropdownOpen(false);
      if (settingsRef.current && !settingsRef.current.contains(e.target)) setSettingsOpen(false);
      if (navContainerRef.current && !navContainerRef.current.contains(e.target)) {
        setCatDropdownOpen(false);
        setMobileMenuOpen(false);
      }
    };
    const onResize = () => {
      if (window.matchMedia('(min-width: 981px)').matches) setMobileMenuOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('click', onClickOutside);
    window.addEventListener('resize', onResize);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('click', onClickOutside);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  const closeAll = () => {
    setCatDropdownOpen(false);
    setUserDropdownOpen(false);
    setNotifOpen(false);
    setSettingsOpen(false);
    setMobileMenuOpen(false);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const term = localSearch.trim();
    if (setSearchQuery) setSearchQuery(term);
    setMobileMenuOpen(false);
    if (term) {
      navigate(`/?q=${encodeURIComponent(term)}`);
    } else {
      navigate('/');
    }
  };

  const isAdmin = user?.role === 'ROLE_ADMIN' || user?.email?.includes('admin');
  const displayName = user?.name || user?.fullName || user?.username || 'Reader';
  const onHome = location.pathname === '/' && !location.search;
  const onExplore = location.pathname.startsWith('/category') || location.pathname.startsWith('/explore');

  return (
    <div ref={navContainerRef} className="kx-nav-wrap">
      <a className="skip-link" href="#main">Skip to content</a>

      <header className="kx-header" ref={headerRef}>
        <div className="kx-header-inner">
          <Link
            to="/"
            className="kx-brand"
            aria-label="Keryss home"
            onClick={() => { if (setSearchQuery) setSearchQuery(''); closeAll(); }}
          >
            <span className="kx-brand-mark"><SpeedMonogram size={22} /></span>
            <span className="kx-brand-name">Keryss</span>
          </Link>

          <nav className="kx-nav" aria-label="Primary">
            <Link
              to="/"
              className={`kx-nav-link ${onHome ? 'active' : ''}`}
              onClick={() => { if (setSearchQuery) setSearchQuery(''); closeAll(); }}
            >
              Home
            </Link>

            <div className="kx-dropdown">
              <button
                type="button"
                className={`kx-nav-link kx-nav-trigger ${onExplore || catDropdownOpen ? 'active' : ''}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setCatDropdownOpen(!catDropdownOpen);
                  setUserDropdownOpen(false);
                  setNotifOpen(false);
                  setSettingsOpen(false);
                }}
                aria-expanded={catDropdownOpen}
                aria-haspopup="menu"
              >
                Explore <ChevronDown size={14} className={`kx-chevron ${catDropdownOpen ? 'open' : ''}`} aria-hidden="true" />
              </button>

              {catDropdownOpen && (
                <div className="kx-popover kx-popover--cats" role="menu">
                  <div className="kx-popover-top">
                    <p className="kx-popover-heading">Explore by topic</p>
                    <Link to="/explore" onClick={closeAll} className="kx-text-link">
                      View all
                    </Link>
                  </div>
                  <div className="kx-cats-list">
                    {categories.map((cat) => (
                      <div key={cat.id} className="kx-cats-row">
                        <Link to={`/category/${cat.id}`} onClick={closeAll} className="kx-cats-main" role="menuitem">
                          {cat.name}
                        </Link>
                        <span className="kx-cats-subs">
                          {cat.subCategories?.slice(0, 2).map((sub) => (
                            <Link
                              key={sub.id}
                              to={`/category/${cat.id}?sub=${encodeURIComponent(sub.name)}`}
                              onClick={closeAll}
                              className="kx-cats-sub"
                              role="menuitem"
                            >
                              {sub.name}
                            </Link>
                          ))}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <Link
              to="/news"
              className={`kx-nav-link ${location.pathname.startsWith('/news') ? 'active' : ''}`}
              onClick={closeAll}
            >
              News
            </Link>
            <Link
              to="/events"
              className={`kx-nav-link ${location.pathname.startsWith('/events') ? 'active' : ''}`}
              onClick={closeAll}
            >
              Events
            </Link>
          </nav>

          <div className="kx-header-actions">
            <form onSubmit={handleSearchSubmit} className="kx-search" role="search">
              <Search size={15} className="kx-search-icon" aria-hidden="true" />
              <input
                type="text"
                className="kx-search-input"
                placeholder="Search stories"
                aria-label="Search stories"
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
              />
            </form>

            {isAuthenticated ? (
              <div className="kx-user-group">
                <Link to="/write" className="kx-btn kx-btn-primary kx-btn-sm kx-write-btn" title="Write a story">
                  <PenSquare size={15} aria-hidden="true" /> Write
                </Link>

                <div className="kx-dropdown" ref={notifRef}>
                  <button
                    type="button"
                    onClick={() => { setNotifOpen(!notifOpen); setUserDropdownOpen(false); setSettingsOpen(false); setCatDropdownOpen(false); }}
                    className="kx-icon-btn"
                    aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : 'Notifications'}
                    aria-expanded={notifOpen}
                    aria-haspopup="menu"
                  >
                    <Bell size={19} />
                    {unreadCount > 0 && <span className="kx-badge-dot" aria-hidden="true" />}
                  </button>
                  {notifOpen && (
                    <div className="kx-popover kx-popover--right kx-popover--notif" role="menu">
                      <div className="kx-popover-top">
                        <p className="kx-popover-heading">Notifications</p>
                        {unreadCount > 0 && (
                          <button type="button" onClick={markAllRead} className="kx-text-link kx-text-link--btn">Mark all read</button>
                        )}
                      </div>
                      <div className="kx-notif-list">
                        {notifications.length === 0 ? (
                          <p className="kx-empty-note">You are all caught up.</p>
                        ) : (
                          notifications.slice(0, 8).map((n) => (
                            <button
                              type="button"
                              key={n.id}
                              className={`kx-notif-item ${!n.read ? 'is-unread' : ''}`}
                              onClick={() => {
                                markRead(n.id);
                                setNotifOpen(false);
                                if (n.link) navigate(n.link);
                              }}
                            >
                              <span className="kx-notif-title">{n.title}</span>
                              <span className="kx-notif-msg">{n.message}</span>
                              <span className="kx-notif-time">{formatDate(n.createdAt)}</span>
                            </button>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>

                <div className="kx-dropdown" ref={userMenuRef}>
                  <button
                    type="button"
                    className={`kx-account-trigger ${userDropdownOpen ? 'active' : ''}`}
                    onClick={() => { setUserDropdownOpen(!userDropdownOpen); setNotifOpen(false); setSettingsOpen(false); setCatDropdownOpen(false); }}
                    aria-label="Open account menu"
                    aria-expanded={userDropdownOpen}
                    aria-haspopup="menu"
                    title={displayName}
                  >
                    <UserAvatar src={user?.avatarUrl} name={displayName} size={32} alt="" />
                    <ChevronDown size={14} className={`kx-chevron ${userDropdownOpen ? 'open' : ''}`} aria-hidden="true" />
                  </button>
                  {userDropdownOpen && (
                    <div className="kx-popover kx-account-menu">
                      <Link to="/profile" className="kx-account-head" onClick={() => setUserDropdownOpen(false)}>
                        <UserAvatar src={user?.avatarUrl} name={displayName} size={40} alt="" />
                        <span className="kx-account-head-text">
                          <span className="kx-account-name">{displayName}</span>
                          <span className="kx-account-email">
                            {user?.username ? `@${user.username}` : (user?.email || 'reader@keryss.dev')}
                          </span>
                        </span>
                      </Link>
                      <Link to="/profile" className="kx-menu-item" onClick={() => setUserDropdownOpen(false)}>
                        <User size={15} /> Profile
                      </Link>
                      {isAdmin && (
                        <Link to="/admin" className="kx-menu-item" onClick={() => setUserDropdownOpen(false)}>
                          <Shield size={15} /> Admin Center
                        </Link>
                      )}
                      <Link to="/dashboard" className="kx-menu-item" onClick={() => setUserDropdownOpen(false)}>
                        <PenSquare size={15} /> Author Studio
                      </Link>
                      <Link to="/user" className="kx-menu-item" onClick={() => setUserDropdownOpen(false)}>
                        <Bookmark size={15} /> Reading List
                      </Link>
                      <button
                        type="button"
                        onClick={() => {
                          logout();
                          setUserDropdownOpen(false);
                          navigate('/');
                        }}
                        className="kx-menu-item kx-menu-item--danger"
                      >
                        <LogOut size={15} /> Sign out
                      </button>
                    </div>
                  )}
                </div>

                <div className="kx-dropdown" ref={settingsRef}>
                  <button
                    type="button"
                    className={`kx-icon-btn kx-settings-btn ${settingsOpen ? 'active' : ''}`}
                    onClick={() => { setSettingsOpen(!settingsOpen); setUserDropdownOpen(false); setNotifOpen(false); setCatDropdownOpen(false); }}
                    aria-label="Settings menu"
                    aria-expanded={settingsOpen}
                    aria-haspopup="menu"
                    title="Settings"
                  >
                    <Menu size={20} />
                  </button>
                  {settingsOpen && (
                    <div className="kx-popover kx-popover--right kx-settings-menu" role="menu">
                      <div className="kx-popover-top">
                        <p className="kx-popover-heading">Settings</p>
                      </div>

                      <button type="button" className="kx-menu-item" onClick={() => { setSettingsOpen(false); navigate('/profile'); }}>
                        <Settings size={15} /> Manage profile
                      </button>

                      <button type="button" className="kx-menu-item" onClick={toggleTheme}>
                        {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
                        {theme === 'dark' ? 'Light mode' : 'Dark mode'}
                      </button>

                      <div className="kx-menu-section">
                        <p className="kx-menu-section-label">Account type</p>
                        <div className="kx-account-type-row">
                          <button
                            type="button"
                            className={`kx-account-type-btn ${accountType === 'public' ? 'active' : ''}`}
                            onClick={() => setAccountType('public')}
                          >
                            <Globe size={14} /> Public
                          </button>
                          <button
                            type="button"
                            className={`kx-account-type-btn ${accountType === 'private' ? 'active' : ''}`}
                            onClick={() => setAccountType('private')}
                          >
                            <Lock size={14} /> Private
                          </button>
                        </div>
                        <p className="kx-menu-hint">
                          {accountType === 'private' ? 'Private account selected. Only you can manage your profile details here.' : 'Public account selected. Your profile is visible to readers.'}
                        </p>
                      </div>

                      <Link to="/profile?tab=saved" className="kx-menu-item" onClick={() => setSettingsOpen(false)}>
                        <Bookmark size={15} /> Saved articles
                      </Link>
                      <Link to="/profile?tab=liked" className="kx-menu-item" onClick={() => setSettingsOpen(false)}>
                        <HeartIcon /> Liked articles
                      </Link>
                      <Link to="/profile?tab=commented" className="kx-menu-item" onClick={() => setSettingsOpen(false)}>
                        <CommentIcon /> Commented articles
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="kx-guest-actions">
                <Link to="/login" className="kx-signin-link">Sign in</Link>
                <Link to="/register" className="kx-btn kx-btn-primary kx-btn-sm">Get started</Link>
                <div className="kx-dropdown" ref={settingsRef}>
                  <button
                    type="button"
                    className={`kx-icon-btn kx-settings-btn ${settingsOpen ? 'active' : ''}`}
                    onClick={() => { setSettingsOpen(!settingsOpen); setCatDropdownOpen(false); }}
                    aria-label="Settings menu"
                    aria-expanded={settingsOpen}
                    aria-haspopup="menu"
                    title="Settings"
                  >
                    <Menu size={20} />
                  </button>
                  {settingsOpen && (
                    <div className="kx-popover kx-popover--right kx-settings-menu" role="menu">
                      <div className="kx-popover-top"><p className="kx-popover-heading">Settings</p></div>
                      <button type="button" className="kx-menu-item" onClick={toggleTheme}>
                        {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
                        {theme === 'dark' ? 'Light mode' : 'Dark mode'}
                      </button>
                      <div className="kx-menu-section">
                        <p className="kx-menu-section-label">Account type</p>
                        <div className="kx-account-type-row">
                          <button type="button" className={`kx-account-type-btn ${accountType === 'public' ? 'active' : ''}`} onClick={() => setAccountType('public')}><Globe size={14} /> Public</button>
                          <button type="button" className={`kx-account-type-btn ${accountType === 'private' ? 'active' : ''}`} onClick={() => setAccountType('private')}><Lock size={14} /> Private</button>
                        </div>
                      </div>
                      <Link to="/login" className="kx-menu-item" onClick={() => setSettingsOpen(false)}><User size={15} /> Sign in to manage profile</Link>
                    </div>
                  )}
                </div>
              </div>
            )}

            <button
              type="button"
              className="kx-burger"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}
              aria-controls="kx-mobile-menu"
            >
              {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </header>

      {mobileMenuOpen && (
        <nav id="kx-mobile-menu" className="kx-mobile-menu" aria-label="Mobile">
          <form onSubmit={handleSearchSubmit} className="kx-mobile-search" role="search">
            <Search size={16} />
            <input
              type="text"
              placeholder="Search stories, topics, authors"
              aria-label="Search stories"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
            />
          </form>

          <div className="kx-mobile-links">
            <Link to="/" className="kx-mobile-link" onClick={() => { closeAll(); if (setSearchQuery) setSearchQuery(''); }}>Home</Link>
            <Link to="/explore" className="kx-mobile-link" onClick={closeAll}>Explore</Link>
            <Link to="/news" className="kx-mobile-link" onClick={closeAll}>News</Link>
            <Link to="/events" className="kx-mobile-link" onClick={closeAll}>Events</Link>
          </div>

          <div className="kx-mobile-links kx-mobile-links--bordered">
            <p className="kx-mobile-section-title">Settings</p>
            <Link to="/profile" className="kx-mobile-link" onClick={closeAll}>Manage profile</Link>
            <button type="button" className="kx-mobile-link kx-mobile-link-btn" onClick={toggleTheme}>{theme === 'dark' ? 'Light mode' : 'Dark mode'}</button>
            <button type="button" className="kx-mobile-link kx-mobile-link-btn" onClick={() => setAccountType(accountType === 'private' ? 'public' : 'private')}>Account type: {accountType === 'private' ? 'Private' : 'Public'} (tap to change)</button>
            <Link to="/profile?tab=saved" className="kx-mobile-link" onClick={closeAll}>Saved articles</Link>
            <Link to="/profile?tab=liked" className="kx-mobile-link" onClick={closeAll}>Liked articles</Link>
            <Link to="/profile?tab=commented" className="kx-mobile-link" onClick={closeAll}>Commented articles</Link>
          </div>

          {isAuthenticated ? (
            <div className="kx-mobile-links kx-mobile-links--bordered">
              <Link to="/write" className="kx-mobile-link" onClick={closeAll}>Write a story</Link>
              <Link to="/dashboard" className="kx-mobile-link" onClick={closeAll}>Author Studio</Link>
              <Link to="/user" className="kx-mobile-link" onClick={closeAll}>Reading List</Link>
              {isAdmin && <Link to="/admin" className="kx-mobile-link" onClick={closeAll}>Admin Center</Link>}
              <button
                type="button"
                className="kx-mobile-link kx-mobile-link--danger"
                onClick={() => { logout(); closeAll(); navigate('/'); }}
              >
                Sign out
              </button>
            </div>
          ) : (
            <div className="kx-mobile-auth">
              <Link to="/login" className="kx-btn kx-btn-secondary" onClick={closeAll}>Sign in</Link>
              <Link to="/register" className="kx-btn kx-btn-primary" onClick={closeAll}>Get started</Link>
            </div>
          )}
        </nav>
      )}
    </div>
  );
};

const HeartIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
);
const CommentIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
);

export default Navbar;
