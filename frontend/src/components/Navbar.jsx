import React, { useContext, useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { CategoryContext } from '../context/CategoryContext';
import { NotificationContext } from '../context/NotificationContext';
import {
  PenSquare, User, LogOut,
  Bell, Shield, ChevronDown, CheckCheck, Sparkles, Search
} from 'lucide-react';
import { SpeedMonogram } from './SpeedMonogram';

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

  // Measure floating nav height -> --targo-nav-h so full-bleed Hero starts cleanly at y=0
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

  // Close popovers & mobile drawer on Escape, click outside, or desktop resize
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
    const mq = window.matchMedia('(min-width: 769px)');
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
  const avatarInitial = displayName.trim().charAt(0).toUpperCase() || 'K';

  return (
    <div ref={navContainerRef}>
      <a className="skip-link" href="#main">Skip to content</a>

      <header className="targo-nav" ref={headerRef}>
        {/* LEFT: Brand Logo */}
        <Link
          to="/"
          className="targo-logo"
          aria-label="Keryx — home"
          onClick={() => { if (setSearchQuery) setSearchQuery(''); }}
        >
          <span className="targo-logo-badge">
            <SpeedMonogram size={20} />
          </span>
          <span className="targo-logo-wordmark">
            Keryx<span className="targo-logo-dot">.</span>
          </span>
        </Link>

        {/* CENTER: Primary Navigation Links */}
        <nav className="targo-links" aria-label="Primary">
          <Link
            to="/"
            className={`targo-nav-link ${location.pathname === '/' && !location.search ? 'active' : ''}`}
            onClick={() => { if (setSearchQuery) setSearchQuery(''); }}
          >
            Home
          </Link>

          <Link
            to="/news"
            className={`targo-nav-link ${location.pathname.startsWith('/news') ? 'active' : ''}`}
          >
            News
          </Link>

          <div className="nav-dropdown-container">
            <button
              type="button"
              className={`targo-nav-link ${location.pathname.startsWith('/category') || location.pathname.startsWith('/explore') ? 'active' : ''}`}
              onClick={() => {
                setCatDropdownOpen(!catDropdownOpen);
                setNotifDrawerOpen(false);
                setUserDropdownOpen(false);
              }}
              aria-expanded={catDropdownOpen}
            >
              <span>Categories</span>
              <ChevronDown size={14} className={`chevron-icon ${catDropdownOpen ? 'rotate' : ''}`} />
            </button>

            {catDropdownOpen && (
              <div className="targo-popover targo-cat-popover">
                <div className="targo-cat-popover-head">
                  <span>Explore Channels &amp; Topics</span>
                  <Link
                    to="/explore"
                    onClick={() => setCatDropdownOpen(false)}
                    className="targo-cat-popover-link"
                  >
                    View All →
                  </Link>
                </div>
                <div className="targo-cat-popover-grid">
                  {categories.slice(0, 8).map((cat) => (
                    <div key={cat.id}>
                      <Link
                        to={`/category/${cat.slug}`}
                        className="targo-cat-group-title"
                        onClick={() => setCatDropdownOpen(false)}
                      >
                        {cat.name}
                      </Link>
                      <div className="targo-cat-sub-links">
                        {(cat.subCategories || []).slice(0, 3).map((sub) => (
                          <Link
                            key={sub.id}
                            to={`/category/${cat.slug}/${sub.slug}`}
                            className="targo-cat-sub-link"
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

          <Link
            to="/events"
            className={`targo-nav-link ${location.pathname.startsWith('/events') ? 'active' : ''}`}
          >
            Events
          </Link>
        </nav>

        {/* RIGHT: Search, Notifications & Auth Actions */}
        <div className="targo-nav-right">
          <form onSubmit={handleSearchSubmit} className="targo-nav-search">
            <Search size={14} className="targo-nav-search-icon" />
            <input
              type="text"
              className="targo-nav-search-input"
              placeholder="Search articles..."
              aria-label="Search articles"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
            />
          </form>

          {isAuthenticated ? (
            <div className="logged-in-group">
              <Link to="/write" className="targo-contact-btn targo-contact-btn--primary targo-write-desktop" title="Write a Story">
                <PenSquare size={14} />
                <span>Write</span>
              </Link>

              <div className="nav-dropdown-container">
                <button
                  type="button"
                  className="targo-icon-btn"
                  title="Real-time Notifications"
                  onClick={() => {
                    setNotifDrawerOpen(!notifDrawerOpen);
                    setCatDropdownOpen(false);
                    setUserDropdownOpen(false);
                  }}
                  aria-label="Notifications"
                >
                  <Bell size={17} />
                  {unreadCount > 0 && (
                    <span className="notif-badge">{unreadCount}</span>
                  )}
                </button>

                {notifDrawerOpen && (
                  <div className="targo-popover targo-notif-popover">
                    <div className="targo-cat-popover-head" style={{ marginBottom: '10px', paddingBottom: '8px' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                        <Sparkles size={14} color="#0a6f8c" />
                        Live Updates
                      </span>
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          onClick={markAllRead}
                          className="targo-cat-popover-link"
                          style={{ background: 'none', border: 0, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                        >
                          <CheckCheck size={13} /> Mark read
                        </button>
                      )}
                    </div>

                    <div className="notif-list">
                      {notifications.length === 0 ? (
                        <p className="targo-lead" style={{ fontSize: '13px', textAlign: 'center', padding: '14px 0' }}>
                          No new updates right now.
                        </p>
                      ) : (
                        notifications.map((n) => (
                          <Link
                            key={n.id}
                            to={n.link || '/'}
                            onClick={() => setNotifDrawerOpen(false)}
                            className={`notif-item ${!n.read ? 'unread' : ''}`}
                          >
                            <div className="notif-item-header">
                              <span className="notif-type-tag">{n.type}</span>
                              <span className="notif-time">{n.timestamp}</span>
                            </div>
                            <h5 className="notif-item-title">{n.title}</h5>
                            <p className="notif-item-msg">{n.message}</p>
                          </Link>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div className="user-dropdown-container">
                <button
                  type="button"
                  className="targo-user-btn"
                  onClick={() => {
                    setUserDropdownOpen(!userDropdownOpen);
                    setCatDropdownOpen(false);
                    setNotifDrawerOpen(false);
                  }}
                  aria-label="User Menu"
                  aria-expanded={userDropdownOpen}
                >
                  {user?.avatarUrl ? (
                    <img
                      src={user.avatarUrl}
                      alt={displayName}
                      className="targo-user-avatar"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80';
                      }}
                    />
                  ) : (
                    <span className="targo-user-avatar" aria-hidden="true">{avatarInitial}</span>
                  )}
                  <span className="targo-user-meta">
                    <span className="targo-user-name">{displayName}</span>
                    <span className="targo-user-role">{isAdmin ? 'Admin' : 'Author'}</span>
                  </span>
                </button>

                {userDropdownOpen && (
                  <div className="targo-popover targo-account-menu">
                    <div className="targo-account-menu-head">
                      <p className="targo-user-name" style={{ maxWidth: 'none' }}>{displayName}</p>
                      <p style={{ fontSize: '12px', color: '#3d4653', fontFamily: 'var(--font-main)', marginTop: '2px' }}>
                        {user?.email || 'author@keryx.dev'}
                      </p>
                    </div>

                    {isAdmin && (
                      <Link
                        to="/admin"
                        className="targo-account-menu-item"
                        onClick={() => setUserDropdownOpen(false)}
                      >
                        <Shield size={15} />
                        <span>Admin Center</span>
                      </Link>
                    )}

                    <Link
                      to="/dashboard"
                      className="targo-account-menu-item"
                      onClick={() => setUserDropdownOpen(false)}
                    >
                      <PenSquare size={15} />
                      <span>Author Studio</span>
                    </Link>

                    <Link
                      to="/user"
                      className="targo-account-menu-item"
                      onClick={() => setUserDropdownOpen(false)}
                    >
                      <User size={15} />
                      <span>User Dashboard</span>
                    </Link>

                    <button
                      type="button"
                      onClick={() => {
                        logout();
                        setUserDropdownOpen(false);
                        navigate('/');
                      }}
                      className="targo-account-menu-item targo-account-menu-item--danger"
                    >
                      <LogOut size={15} />
                      <span>Sign Out</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="auth-group targo-nav-auth-desktop">
              <Link to="/login" className="targo-nav-signin">
                Sign In
              </Link>
              <Link to="/register" className="targo-contact-btn targo-contact-btn--primary">
                Get Started
              </Link>
            </div>
          )}

          {/* Mobile Burger Button */}
          <button
            type="button"
            className="targo-burger"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
            aria-controls="targo-mobile-menu"
          >
            <span></span>
            <span></span>
            <span></span>
          </button>
        </div>
      </header>

      {/* Mobile Frosted Drawer */}
      {mobileMenuOpen && (
        <nav id="targo-mobile-menu" className="targo-mobile-menu" aria-label="Mobile">
          <form onSubmit={handleSearchSubmit}>
            <input
              type="text"
              className="input-field"
              placeholder="Search articles, topics..."
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
            />
          </form>

          <Link
            to="/"
            className="targo-mobile-link"
            onClick={() => { setMobileMenuOpen(false); if (setSearchQuery) setSearchQuery(''); }}
          >
            Home
          </Link>
          <Link to="/news" className="targo-mobile-link" onClick={() => setMobileMenuOpen(false)}>
            News
          </Link>
          <Link to="/explore" className="targo-mobile-link" onClick={() => setMobileMenuOpen(false)}>
            Explore Channels
          </Link>
          <Link to="/events" className="targo-mobile-link" onClick={() => setMobileMenuOpen(false)}>
            Events
          </Link>

          {isAuthenticated ? (
            <>
              <Link to="/write" className="targo-mobile-link" onClick={() => setMobileMenuOpen(false)}>
                Write a Story
              </Link>
              <Link to="/dashboard" className="targo-mobile-link" onClick={() => setMobileMenuOpen(false)}>
                Author Studio
              </Link>
              <Link to="/user" className="targo-mobile-link" onClick={() => setMobileMenuOpen(false)}>
                User Dashboard
              </Link>
              {isAdmin && (
                <Link to="/admin" className="targo-mobile-link" onClick={() => setMobileMenuOpen(false)}>
                  Admin Center
                </Link>
              )}
              <button
                type="button"
                className="targo-mobile-link"
                onClick={() => {
                  logout();
                  setMobileMenuOpen(false);
                  navigate('/');
                }}
              >
                Sign Out
              </button>
            </>
          ) : (
            <div style={{ display: 'flex', gap: '10px', paddingTop: '8px', borderTop: '1px solid rgba(18, 33, 46, 0.1)' }}>
              <Link
                to="/login"
                className="targo-btn targo-btn-sm"
                style={{ flex: 1 }}
                onClick={() => setMobileMenuOpen(false)}
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="targo-btn targo-btn-cyan targo-btn-sm"
                style={{ flex: 1 }}
                onClick={() => setMobileMenuOpen(false)}
              >
                Get Started
              </Link>
            </div>
          )}
        </nav>
      )}
    </div>
  );
};

export default Navbar;
