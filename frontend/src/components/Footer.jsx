import React from 'react';
import { Link } from 'react-router-dom';
import { SpeedMonogram } from './SpeedMonogram';

export const Footer = () => {
  return (
    <footer className="kx-footer" aria-label="Footer">
      <div className="kx-container">
        <div className="kx-footer-grid">
          <div className="kx-footer-brand">
            <Link to="/" className="kx-footer-logo" aria-label="Keryss home">
              <span className="kx-footer-mark"><SpeedMonogram size={18} /></span>
              <span className="kx-footer-name">Keryss<span>.</span></span>
            </Link>
            <p className="kx-footer-tagline">Ideas worth publishing. Stories worth reading.</p>
            <p className="kx-footer-about">
              A modern publishing platform for engineers, researchers, and independent
              writers who care about craft, clarity, and ideas that last.
            </p>
          </div>

          <nav aria-label="Read" className="kx-footer-col">
            <p className="kx-footer-title">Read</p>
            <ul>
              <li><Link to="/" className="kx-footer-link">Latest stories</Link></li>
              <li><Link to="/explore" className="kx-footer-link">Explore topics</Link></li>
              <li><Link to="/news" className="kx-footer-link">Newsroom</Link></li>
              <li><Link to="/events" className="kx-footer-link">Events</Link></li>
            </ul>
          </nav>

          <nav aria-label="Write" className="kx-footer-col">
            <p className="kx-footer-title">Write</p>
            <ul>
              <li><Link to="/write" className="kx-footer-link">Start a story</Link></li>
              <li><Link to="/dashboard" className="kx-footer-link">Author Studio</Link></li>
              <li><Link to="/register" className="kx-footer-link">Create an account</Link></li>
              <li><Link to="/login" className="kx-footer-link">Sign in</Link></li>
            </ul>
          </nav>

          <nav aria-label="Account" className="kx-footer-col">
            <p className="kx-footer-title">Your account</p>
            <ul>
              <li><Link to="/bookmarks" className="kx-footer-link">Saved articles</Link></li>
              <li><Link to="/user" className="kx-footer-link">Reading list</Link></li>
              <li><Link to="/profile" className="kx-footer-link">Profile</Link></li>
              <li><Link to="/admin" className="kx-footer-link">Admin Center</Link></li>
            </ul>
          </nav>
        </div>

        <div className="kx-footer-bottom">
          <p>© {new Date().getFullYear()} Keryx Publishing Platform. All rights reserved.</p>
          <p className="kx-footer-built">Built with Spring Boot, React, and PostgreSQL</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
