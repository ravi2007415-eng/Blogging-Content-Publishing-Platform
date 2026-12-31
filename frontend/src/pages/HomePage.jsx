import React, { useState, useEffect, useContext, useMemo, useRef } from 'react';
import { CategoryContext } from '../context/CategoryContext';
import { blogApi } from '../api/blogApi';
import { BlogCard } from '../components/BlogCard';
import { LiveTicker } from '../components/LiveTicker';
import { formatDate, calculateReadTime } from '../utils/helpers';
import {
  TrendingUp, SearchX, ArrowRight, ArrowUpRight, Loader2, Clock, Check, Pause, Play
} from 'lucide-react';
import { useSearchParams, Link } from 'react-router-dom';

const TRENDING_SEARCHES = [
  'Artificial Intelligence',
  'React.js',
  'Python',
  'Java',
  'Cloud Computing',
  'Cybersecurity',
  'Web Development',
  'Career & Jobs',
];

const WORKFLOW_STEPS = [
  {
    n: '01',
    t: 'Draft',
    d: 'Write in a focused editor with clear structure, tags, and topic mapping.',
    items: ['Clean writing workspace', 'Topic and sub-channel tagging', 'Draft autosave'],
  },
  {
    n: '02',
    t: 'Refine',
    d: 'Preview the reading experience, cover image, and summary before publishing.',
    items: ['Cover and metadata preview', 'Curated summary snippets', 'Readable typography'],
  },
  {
    n: '03',
    t: 'Publish',
    d: 'Ship your story straight to its topic hub and the main reading feed.',
    items: ['One-click publish', 'Category and topic routing', 'Instantly live on the home feed'],
  },
];

export const HomePage = ({ searchQuery, setSearchQuery }) => {
  const { categories } = useContext(CategoryContext);
  const [searchParams, setSearchParams] = useSearchParams();
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState(null);
  const [tickerPaused, setTickerPaused] = useState(false);
  const tickerTrackRef = useRef(null);

  const urlQuery = searchParams.get('q') || '';
  const activeQuery = searchQuery || urlQuery;
  const [activeCategoryId, setActiveCategoryId] = useState('all');

  useEffect(() => {
    if (urlQuery && urlQuery !== searchQuery && setSearchQuery) {
      setSearchQuery(urlQuery);
    }
  }, [urlQuery, searchQuery, setSearchQuery]);

  useEffect(() => {
    const fetchBlogs = async () => {
      setLoading(true);
      setFetchError(null);
      try {
        const data = await blogApi.getAll();
        const list = Array.isArray(data) ? data : (data.content || []);
        const published = list.filter((b) => b.status === 'PUBLISHED');
        setBlogs(published);
      } catch (err) {
        console.error('Failed to fetch blogs', err);
        setFetchError('Could not load stories. The server may be waking up.');
      } finally {
        setLoading(false);
      }
    };
    fetchBlogs();
  }, []);

  const filteredBlogs = blogs.filter((blog) => {
    const matchesSearch =
      !activeQuery ||
      (blog.title && blog.title.toLowerCase().includes(activeQuery.toLowerCase())) ||
      (blog.summary && blog.summary.toLowerCase().includes(activeQuery.toLowerCase()));

    const matchesCategory =
      activeCategoryId === 'all' ||
      (blog.category && blog.category.id === activeCategoryId);

    return matchesSearch && matchesCategory;
  });

  const trendingBlogs = useMemo(() => {
    const sorted = [...blogs].sort((a, b) => {
      const likesDiff = (b.likesCount || 0) - (a.likesCount || 0);
      if (likesDiff !== 0) return likesDiff;
      const viewsDiff = (b.viewsCount || 0) - (a.viewsCount || 0);
      if (viewsDiff !== 0) return viewsDiff;
      return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
    });
    return sorted.slice(0, 8);
  }, [blogs]);

  const resetFilters = () => {
    setActiveCategoryId('all');
    if (setSearchQuery) setSearchQuery('');
    setSearchParams({});
  };

  const isSearch = activeQuery.trim().length > 0;
  const showHero = !isSearch && !loading && filteredBlogs.length > 0;
  const heroBlog = showHero ? filteredBlogs[0] : null;
  const listBlogs = showHero ? filteredBlogs.slice(1) : filteredBlogs;
  const authorName = (blog) => blog?.author?.fullName || blog?.author?.name || blog?.author?.username || 'Keryss writer';
  const authorHandle = (blog) => blog?.author?.username ? `/u/${blog.author.username}` : null;
  const blogUrl = (blog) => `/blog/${blog.slug || blog.id}`;

  const handleTrendingClick = (term) => {
    if (setSearchQuery) setSearchQuery(term);
    setSearchParams({ q: term });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const featureBlog = blogs[0];
  const featureImage = featureBlog?.coverImageUrl || featureBlog?.coverImage;
  const featureAuthor = featureBlog?.author?.fullName || featureBlog?.author?.name || featureBlog?.author?.username || 'Keryx Editorial';
  const featureUrl = featureBlog ? `/blog/${featureBlog.slug || featureBlog.id}` : '#latest';

  return (
    <div className="kx-home">
      {!isSearch ? (
        <section className="kx-hero" aria-label="Featured">
          <div className="kx-container kx-hero-grid">
            <div className="kx-hero-copy">
              <LiveTicker />

              <p className="kx-kicker">
                <span className="kx-kicker-line" aria-hidden="true" />
                A journal for builders and independent thinkers
              </p>

              <h1 className="kx-hero-title">
                Ideas worth publishing.
                <em>Stories worth reading.</em>
              </h1>

              <p className="kx-hero-sub">
                Keryx is a modern publication for engineers, researchers, and writers. Read in-depth
                stories across software, AI, and culture, or publish your own with tools built for
                serious writing.
              </p>

              <div className="kx-hero-cta">
                <Link to="/write" className="kx-btn kx-btn-primary kx-btn-lg">
                  Start writing <ArrowRight size={16} />
                </Link>
                <Link to="/explore" className="kx-btn kx-btn-secondary kx-btn-lg">
                  Explore stories
                </Link>
              </div>

              <div className="kx-hero-topics" aria-label="Trending topics">
                <span className="kx-topics-label">
                  <TrendingUp size={14} aria-hidden="true" /> Trending
                </span>
                <div className="kx-topics-list">
                  {TRENDING_SEARCHES.slice(0, 6).map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => handleTrendingClick(term)}
                      className="kx-topic-chip"
                    >
                      #{term}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="kx-hero-feature">
              {loading ? (
                <div className="kx-feature-card kx-feature-card--loading" aria-hidden="true">
                  <div className="kx-skeleton kx-skeleton--feature" />
                </div>
              ) : featureBlog ? (
                <article className="kx-feature-card">
                  <Link to={featureUrl} className="kx-feature-link">
                    {featureImage ? (
                      <img src={featureImage} alt="" className="kx-feature-img" />
                    ) : (
                      <span className="kx-feature-fallback" aria-hidden="true" />
                    )}
                    <span className="kx-feature-scrim" aria-hidden="true" />
                    <span className="kx-feature-top">
                      <span className="kx-feature-label">Featured story</span>
                      {featureBlog.category?.name && (
                        <span className="kx-feature-cat">{featureBlog.category.name}</span>
                      )}
                    </span>
                    <span className="kx-feature-content">
                      <span className="kx-feature-title">{featureBlog.title}</span>
                      <span className="kx-feature-meta">
                        <span>{featureAuthor}</span>
                        <span className="kx-meta-dot" aria-hidden="true" />
                        <span>{formatDate(featureBlog.createdAt)}</span>
                        <span className="kx-meta-dot" aria-hidden="true" />
                        <span className="kx-inline-clock">
                          <Clock size={12} aria-hidden="true" />
                          {featureBlog.readTime || calculateReadTime(featureBlog.content)}
                        </span>
                      </span>
                    </span>
                  </Link>
                </article>
              ) : (
                <div className="kx-feature-empty">
                  <p className="kx-eyebrow">Featured story</p>
                  <h2>New stories are on the way.</h2>
                  <p>Be the first to publish. Your story could be featured right here.</p>
                  <Link to="/write" className="kx-btn kx-btn-primary">
                    Start writing <ArrowRight size={15} />
                  </Link>
                </div>
              )}
            </div>
          </div>
        </section>
      ) : (
        <section className="kx-search-head">
          <div className="kx-container">
            <LiveTicker />
            <p className="kx-eyebrow">Search results</p>
            <h1 className="kx-search-title">
              Stories matching <em>&ldquo;{urlQuery}&rdquo;</em>
            </h1>
            <button type="button" className="kx-text-link kx-text-link--btn" onClick={resetFilters}>
              Clear search
            </button>
          </div>
        </section>
      )}

      {!isSearch && trendingBlogs.length > 0 && (
        <section className="kx-trending-strip" aria-label="Trending stories">
          <div className="kx-container">
            <div className="kx-trending-strip-head">
              <div>
                <p className="kx-eyebrow">Trending now</p>
                <h2 className="kx-trending-strip-title">Most liked recent stories, moving live</h2>
              </div>
              <button
                type="button"
                className="kx-btn kx-btn-secondary kx-btn-sm"
                onClick={() => setTickerPaused((v) => !v)}
                aria-pressed={tickerPaused}
                aria-label={tickerPaused ? 'Play trending train' : 'Pause trending train'}
              >
                {tickerPaused ? <Play size={14} /> : <Pause size={14} />}
                {tickerPaused ? 'Play' : 'Pause'}
              </button>
            </div>
          </div>

          <div className={`kx-trend-marquee ${tickerPaused ? 'is-paused' : ''}`}>
            <div className="kx-trend-track" ref={tickerTrackRef}>
              {[...trendingBlogs, ...trendingBlogs].map((blog, idx) => {
                const handle = authorHandle(blog);
                return (
                  <article className="kx-trend-card" key={`${blog.id}-${idx}`} onClick={() => setTickerPaused(true)}>
                    <Link to={blogUrl(blog)} className="kx-trend-card-link">
                      <div className="kx-trend-card-top">
                        <span className="kx-trend-rank">#{(idx % trendingBlogs.length) + 1}</span>
                        <span className="kx-trend-likes">{blog.likesCount || 0} likes</span>
                      </div>
                      <h3 className="kx-trend-card-title">{blog.title}</h3>
                      <p className="kx-trend-card-summary">{blog.summary || 'Read the full story on Keryss.'}</p>
                      <div className="kx-trend-card-meta">
                        {handle ? (
                          <Link to={handle} className="kx-trend-author" onClick={(e) => e.stopPropagation()}>
                            {authorName(blog)}
                          </Link>
                        ) : (
                          <span className="kx-trend-author">{authorName(blog)}</span>
                        )}
                        <span className="kx-meta-dot" aria-hidden="true" />
                        <span>{formatDate(blog.createdAt)}</span>
                      </div>
                    </Link>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      )}

      <section className="kx-section" id="latest" aria-label="Latest stories">
        <div className="kx-container">
          <div className="kx-section-head">
            <div>
              <p className="kx-eyebrow">{isSearch ? 'Results' : 'Latest stories'}</p>
              <h2 className="kx-section-title">
                {isSearch ? 'What we found' : 'Fresh from the publication'}
              </h2>
            </div>
            {!isSearch && (
              <Link to="/explore" className="kx-section-link">
                See all stories <ArrowUpRight size={15} aria-hidden="true" />
              </Link>
            )}
          </div>

          {!isSearch && categories.length > 0 && (
            <div className="kx-filter-row" aria-label="Filter by topic">
              <button
                type="button"
                className={`kx-filter ${activeCategoryId === 'all' ? 'active' : ''}`}
                onClick={() => setActiveCategoryId('all')}
              >
                All topics
              </button>
              {categories.slice(0, 6).map((cat) => (
                <button
                  type="button"
                  key={cat.id}
                  className={`kx-filter ${activeCategoryId === cat.id ? 'active' : ''}`}
                  onClick={() => setActiveCategoryId(cat.id)}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          )}

          {loading ? (
            <div className="kx-story-list" aria-busy="true" aria-label="Loading stories">
              {[1, 2, 3].map((i) => (
                <div className="kx-story-skel" key={i}>
                  <div className="kx-skel-lines">
                    <div className="kx-skeleton kx-skeleton--kicker" />
                    <div className="kx-skeleton kx-skeleton--title" />
                    <div className="kx-skeleton kx-skeleton--line" />
                    <div className="kx-skeleton kx-skeleton--line kx-skeleton--short" />
                  </div>
                  <div className="kx-skeleton kx-skeleton--thumb" />
                </div>
              ))}
            </div>
          ) : fetchError ? (
            <div className="kx-empty">
              <SearchX size={30} strokeWidth={1.5} />
              <h3>Stories are taking a moment to load</h3>
              <p>{fetchError} Please refresh in a moment.</p>
              <button type="button" className="kx-btn kx-btn-secondary kx-btn-sm" onClick={() => window.location.reload()}>
                Refresh
              </button>
            </div>
          ) : listBlogs.length > 0 ? (
            <div className="kx-story-list">
              {listBlogs.map((blog) => (
                <BlogCard key={blog.id} blog={blog} />
              ))}
            </div>
          ) : heroBlog && !isSearch && activeCategoryId === 'all' ? (
            <p className="kx-empty-note kx-empty-note--pad">More stories are on the way. The featured story above is the latest.</p>
          ) : (
            <div className="kx-empty">
              <SearchX size={30} strokeWidth={1.5} />
              <h3>No stories found</h3>
              <p>{isSearch ? `Nothing matched "${activeQuery}". Try another search or browse by topic.` : 'No stories in this topic yet. Try another topic or clear the filter.'}</p>
              <button type="button" className="kx-btn kx-btn-secondary kx-btn-sm" onClick={resetFilters}>
                {isSearch ? 'Clear search' : 'Show all stories'}
              </button>
            </div>
          )}
        </div>
      </section>

      {!isSearch && (
        <section className="kx-section kx-section--tint" aria-label="How publishing works">
          <div className="kx-container">
            <div className="kx-section-head kx-section-head--center">
              <div>
                <p className="kx-eyebrow">How it works</p>
                <h2 className="kx-section-title">A calm workflow for serious writing.</h2>
                <p className="kx-section-lead">
                  From first draft to a published story, every step is designed to stay out of your
                  way and let the writing lead.
                </p>
              </div>
            </div>

            <div className="kx-steps">
              {WORKFLOW_STEPS.map((step) => (
                <article className="kx-step" key={step.n}>
                  <span className="kx-step-n">{step.n}</span>
                  <h3 className="kx-step-title">{step.t}</h3>
                  <p className="kx-step-desc">{step.d}</p>
                  <ul className="kx-step-list">
                    {step.items.map((item) => (
                      <li key={item}>
                        <Check size={14} className="kx-step-check" aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {!isSearch && (
        <section className="kx-cta-band" aria-label="Start writing">
          <div className="kx-container kx-cta-inner">
            <div>
              <p className="kx-eyebrow">For writers</p>
              <h2 className="kx-cta-title">Your ideas deserve a proper home.</h2>
              <p className="kx-cta-text">
                Publish thoughtful writing, reach curious readers, and keep full ownership of your
                voice. No clutter, just your words.
              </p>
            </div>
            <div className="kx-cta-actions">
              <Link to="/write" className="kx-btn kx-btn-accent kx-btn-lg">
                Start writing for free <ArrowRight size={16} />
              </Link>
              <Link to="/explore" className="kx-btn kx-btn-secondary kx-btn-lg">
                Browse stories
              </Link>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

export default HomePage;
