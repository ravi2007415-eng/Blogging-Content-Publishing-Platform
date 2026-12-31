import React, { useState } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { ToastNotification } from './components/ToastNotification';
import { ScrollToTop } from './components/ScrollToTop';
import { HomePage } from './pages/HomePage';
import { CategorySubDashboardPage } from './pages/CategorySubDashboardPage';
import { EventsPage } from './pages/EventsPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { AuthorDashboardPage } from './pages/AuthorDashboardPage';
import { UserDashboardPage } from './pages/UserDashboardPage';
import { NewsPage } from './pages/NewsPage';
import { NewsDetailPage } from './pages/NewsDetailPage';
import { BlogDetailPage } from './pages/BlogDetailPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { ExplorePage } from './pages/ExplorePage';
import { ProfilePage } from './pages/ProfilePage';
import './App.css';
import './styles/targo-theme.css';

export default function App() {
  const [searchQuery, setSearchQuery] = useState('');
  const location = useLocation();
  const isHome = location.pathname === '/';

  return (
    <div className="app-layout grain">
      <ScrollToTop />
      <Navbar searchQuery={searchQuery} setSearchQuery={setSearchQuery} />
      <ToastNotification />
      <main id="main" tabIndex={-1} className={`main-content ${isHome ? 'main-content--bleed' : ''}`}>
        <Routes>
          <Route path="/" element={<HomePage searchQuery={searchQuery} setSearchQuery={setSearchQuery} />} />
          <Route path="/news" element={<NewsPage />} />
          <Route path="/news/:idOrSlug" element={<NewsDetailPage />} />
          <Route path="/category/:categorySlug" element={<CategorySubDashboardPage />} />
          <Route path="/category/:categorySlug/:subCategorySlug" element={<CategorySubDashboardPage />} />
          <Route path="/events" element={<EventsPage />} />
          <Route path="/admin" element={<AdminDashboardPage />} />
          <Route path="/dashboard" element={<AuthorDashboardPage />} />
          <Route path="/author" element={<AuthorDashboardPage />} />
          <Route path="/write" element={<AuthorDashboardPage />} />
          <Route path="/user" element={<UserDashboardPage />} />
          <Route path="/blog/:idOrSlug" element={<BlogDetailPage />} />
          <Route path="/explore" element={<ExplorePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/u/:username" element={<ProfilePage />} />
          <Route path="/bookmarks" element={<UserDashboardPage />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}
