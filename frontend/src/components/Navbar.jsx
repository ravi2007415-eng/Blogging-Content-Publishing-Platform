import React, { useContext, useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { CategoryContext } from '../context/CategoryContext';
import { NotificationContext } from '../context/NotificationContext';
import {
  PenSquare, User, LogOut, Bell, Shield, ChevronDown, CheckCheck, Search, Menu, X, Bookmark
} from 'lucide-react';
import { SpeedMonogram } from './SpeedMonogram';
import { UserAvatar } from './UserAvatar';

export const Navbar = ({ searchQuery, setSearchQuery }) => {
  const { user, isAuthenticated, logout } = useContext(AuthContext);
  const { categories } = useContext(CategoryContext);
  const { notifications, unreadCount, markAllRead } = useContext(NotificationContext);

  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [catDropdownOpen, setCatDropdownOpen] = useState(false);
  const [notifDrawerOpen, setNotifDrawerOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [localSearch, setLocalSearch] = useState(searchQuery || '');

  const headerRef = useRef(null);
  const navContainerRef = useRef(null);

  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    setLocalSearch(searchQuery || '');
  }, [searchQuery]);

  // Keep --targo-nav-h in sync for any legacy layout that depends on it.
  useEffect(() => {
    const el = headerRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const syncNavHeight = () => {
      document.documentElement.style.setProperty('--targo-nav-h', `${el.offsetHeight}px`);
    };
    syncNavHeight();
    const ro = new ResizeObserver(syncNavHeight);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Close popovers and the mobile drawer on Escape, outside click, or desktop resize.
  useEffect(() => {
    const onKeydown = (e) => {
      if (e.key === 'Escape') {
        setCatDropdownOpen(false);
        setNotifDrawerOpen(false);
        setUserDropdownOpen(false);
        setMobileMenuOpen(false);
      }
    };
    const onClickOutside = (e) => {
      if (navContainerRef.current && !navContainerRef.current.contains(e.target)) {
        setCatDropdownOpen(false);
        setNotifDrawerOpen(false);
        setUserDropdownOpen(false);
        setMobileMenuOpen(false);
      }
    };
    const mq = window.matchMedia('(min-width: 1025px)');
    const onMqChange = (ev) => {
      if (ev.matches) setMobileMenuOpen(false);
    };
    document.addEventListener('keydown', onKeydown);
    document.addEventListener('click', onClickOutside);
    mq.addEventListener('change', onMqChange);
    return () => {
      document.removeEventListener('keydown', onKeydown);
      document.removeEventListener('click', onClickOutside);
      mq.removeEventListener('change', onMqChange);
    };
  }, []);

  const closeAll = () => {
    setCatDropdownOpen(false);
    setNotifDrawerOpen(false);
    setUserDropdownOpen(false);
    setMobileMenuOpen(false);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (localSearch && localSearch.trim()) {
      if (setSearchQuery) setSearchQuery(localSearch.trim());
      navigate(`/?q=${encodeURIComponent(localSearch.trim())}`);
      setMobileMenuOpen(false);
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
            <span className="kx-brand-mark"><SpeedMonogram size={18} /></span>
            <span className="kx-brand-name">Keryss<span className="kx-brand-dot">.</span></span>
          </Link>

          <nav className="kx-nav" aria-label="Primary">
            <Link
              to="/"
              className={`kx-nav-link ${onHome ? 'active' : ''}`}
              onClick={() => { if (setSearchQuery) setSearchQuery(''); }}
            >
              Home
            </Link>
            <Link to="/explore" className={`kx-nav-link ${onExplore ? 'active' : ''}`}>
              Explore
            </Link>
            <div className="kx-dropdown">
              <button
                type="button"
                className={`kx-nav-link ${catDropdownOpen ? 'open' : ''}`}
                onClick={() => {
                  setCatDropdownOpen(!catDropdownOpen);
                  setNotifDrawerOpen(false);
                  setUserDropdownOpen(false);
                }}
                aria-expanded={catDropdownOpen}
                aria-haspopup="true"
              >
                Categories
                <ChevronDown size={14} className={`kx-chevron ${catDropdownOpen ? 'rotate' : ''}`} />
              </button>

              {catDropdownOpen && (
                <div className="kx-popover kx-cat-popover">
                  <div className="kx-popover-head">
                    <span>Browse topics</span>
                    <Link to="/explore" onClick={() => setCatDropdownOpen(false)} className="kx-text-link">
                      View all
                    </Link>
                  </div>
                  <div className="kx-cat-grid">
                    {categories.slice(0, 8).map((cat) => (
                      <div key={cat.id} className="kx-cat-col">
                        <Link
                          to={`/category/${cat.slug}`}
                          className="kx-cat-title"
                          onClick={() => setCatDropdownOpen(false)}
                        >
                          {cat.name}
                        </Link>
                        <div className="kx-cat-subs">
                          {(cat.subCategories || []).slice(0, 3).map((sub) => (
                            <Link
                              key={sub.id}
                              to={`/category/${cat.slug}/${sub.slug}`}
                              className="kx-cat-sub"
                              onClick={() => setCatDropdownOpen(false)}
                            >
                              {sub.name}
                            </Link>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <Link to="/news" className={`kx-nav-link ${location.pathname.startsWith('/news') ? 'active' : ''}`}>
              News
            </Link>
            <Link to="/events" className={`kx-nav-link ${location.pathname.startsWith('/events') ? 'active' : ''}`}>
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
                  <PenSquare size={14} />
                  <span>Write</span>
                </Link>

                <div className="kx-dropdown">
                  <button
                    type="button"
                    className="kx-icon-btn"
                    title="Notifications"
                    aria-label="Notifications"
                    onClick={() => {
                      setNotifDrawerOpen(!notifDrawerOpen);
                      setCatDropdownOpen(false);
                      setUserDropdownOpen(false);
                    }}
                  >
                    <Bell size={18} />
                    {unreadCount > 0 && <span className="kx-dot-badge">{unreadCount}</span>}
                  </button>

                  {notifDrawerOpen && (
                    <div className="kx-popover kx-notif-popover">
                      <div className="kx-popover-head">
                        <span>Notifications</span>
                        {unreadCount > 0 && (
                          <button type="button" onClick={markAllRead} className="kx-text-link kx-text-link--btn">
                            <CheckCheck size={13} /> Mark all read
                          </button>
                        )}
                      </div>
                      <div className="kx-notif-list">
                        {notifications.length === 0 ? (
                          <p className="kx-empty-note">You are all caught up. No new updates.</p>
                        ) : (
                          notifications.map((n) => (
                            <Link
                              key={n.id}
                              to={n.link || '/'}
                              onClick={() => setNotifDrawerOpen(false)}
                              className={`kx-notif-item ${!n.read ? 'unread' : ''}`}
                            >
                              <div className="kx-notif-meta">
                                <span className="kx-notif-type">{n.type}</span>
                                <span className="kx-notif-time">{n.timestamp}</span>
                              </div>
                              <span className="kx-notif-title">{n.title}</span>
                              <span className="kx-notif-msg">{n.message}</span>
                            </Link>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>

                <div className="kx-dropdown kx-account-dropdown">
                  <div className="kx-account-trigger">
                    <Link
                      to="/profile"
                      className="kx-avatar-btn"
                      aria-label="Open your profile"
                      onClick={closeAll}
                    >
                      <UserAvatar src={user?.avatarUrl} name={displayName} size={34} alt="" />
                    </Link>
                    <button
                      type="button"
                      className="kx-account-caret"
                      aria-label="Account menu"
                      aria-expanded={userDropdownOpen}
                      onClick={() => {
                        setUserDropdownOpen(!userDropdownOpen);
                        setCatDropdownOpen(false);
                        setNotifDrawerOpen(false);
                      }}
                    >
                      <ChevronDown size={14} className={`kx-chevron ${userDropdownOpen ? 'rotate' : ''}`} />
                    </button>
                  </div>

                  {userDropdownOpen && (
                    <div className="kx-popover kx-account-menu">
                      <Link to="/profile" className="kx-account-head" onClick={() => setUserDropdownOpen(false)}>
                        <UserAvatar src={user?.avatarUrl} name={displayName} size={40} alt="" />
                        <span className="kx-account-head-text">
                          <span className="kx-account-name">{displayName}</span>
                          <span className="kx-account-email">
                            {user?.username ? `@${user.username}` : (user?.email || 'reader@keryx.dev')}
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
              </div>
            ) : (
              <div className="kx-guest-actions">
                <Link to="/login" className="kx-signin-link">Sign in</Link>
                <Link to="/register" className="kx-btn kx-btn-primary kx-btn-sm">Get started</Link>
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
            <Link to="/" className="kx-mobile-link" onClick={() => { setMobileMenuOpen(false); if (setSearchQuery) setSearchQuery(''); }}>Home</Link>
            <Link to="/explore" className="kx-mobile-link" onClick={closeAll}>Explore</Link>
            <Link to="/news" className="kx-mobile-link" onClick={closeAll}>News</Link>
            <Link to="/events" className="kx-mobile-link" onClick={closeAll}>Events</Link>
          </div>

          {isAuthenticated ? (
            <div className="kx-mobile-links kx-mobile-links--bordered">
              <Link to="/profile" className="kx-mobile-link" onClick={closeAll}>Profile</Link>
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

export default Navbar;
