import React from 'react';
import { Link } from 'react-router-dom';
import { SpeedMonogram } from './SpeedMonogram';

export const Footer = () => {
  return (
    <footer className="targo-footer" aria-label="Footer">
      <div className="targo-container">
        <div className="targo-footer-grid">
          {/* Column 1: Brand & Tagline */}
          <div>
            <Link to="/" className="targo-logo">
              <span className="targo-logo-badge">
                <SpeedMonogram size={20} />
              </span>
              <span className="targo-logo-wordmark">
                Keryx<span className="targo-logo-dot">.</span>
              </span>
            </Link>
            <p
              className="targo-quant"
              style={{
                marginTop: '16px',
                fontSize: '12px',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.22em',
                color: '#3d4653',
              }}
            >
              Write. Publish. Amplify.
            </p>
            <p className="targo-lead" style={{ marginTop: '14px', maxWidth: '300px', fontSize: '14px' }}>
              A high-speed blogging and digital publishing platform built for developers, researchers,
              and independent storytellers.
            </p>
          </div>

          {/* Column 2: Platform */}
          <nav aria-label="Platform">
            <p className="targo-footer-col-title">Platform</p>
            <ul className="targo-footer-list">
              <li><Link to="/" className="targo-footer-link">Latest Articles</Link></li>
              <li><Link to="/explore" className="targo-footer-link">Explore Categories</Link></li>
              <li><Link to="/news" className="targo-footer-link">Breaking News</Link></li>
              <li><Link to="/events" className="targo-footer-link">Events Hub</Link></li>
            </ul>
          </nav>

          {/* Column 3: Community */}
          <nav aria-label="Community">
            <p className="targo-footer-col-title">Community</p>
            <ul className="targo-footer-list">
              <li><Link to="/write" className="targo-footer-link">Write a Story</Link></li>
              <li><Link to="/register" className="targo-footer-link">Join Platform</Link></li>
              <li><Link to="/bookmarks" className="targo-footer-link">Saved Articles</Link></li>
              <li><Link to="/profile" className="targo-footer-link">Author Profile</Link></li>
            </ul>
          </nav>

          {/* Column 4: Stack & Studio */}
          <nav aria-label="Stack">
            <p className="targo-footer-col-title">Architecture</p>
            <ul className="targo-footer-list">
              <li>
                <a href="https://spring.io" target="_blank" rel="noopener noreferrer" className="targo-footer-link">
                  Spring Boot 3
                </a>
              </li>
              <li>
                <a href="https://react.dev" target="_blank" rel="noopener noreferrer" className="targo-footer-link">
                  React 18 &amp; Vite
                </a>
              </li>
              <li>
                <a href="https://www.postgresql.org" target="_blank" rel="noopener noreferrer" className="targo-footer-link">
                  PostgreSQL &amp; Redis
                </a>
              </li>
              <li>
                <Link to="/admin" className="targo-footer-link">Admin Center</Link>
              </li>
            </ul>
          </nav>
        </div>

        <div className="targo-footer-bottom">
          <p>© {new Date().getFullYear()} Keryx Publishing Platform. All rights reserved.</p>
          <p style={{ display: 'flex', flexWrap: 'wrap', gap: '20px', alignItems: 'center' }}>
            <Link to="/explore" className="targo-footer-link" style={{ fontSize: '13px' }}>Channels</Link>
            <Link to="/news" className="targo-footer-link" style={{ fontSize: '13px' }}>Newsroom</Link>
            <Link to="/login" className="targo-footer-link" style={{ fontSize: '13px' }}>Sign In</Link>
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
