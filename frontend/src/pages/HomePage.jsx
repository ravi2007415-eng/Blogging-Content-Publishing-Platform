import React, { useState, useEffect, useContext } from 'react';
import { CategoryContext } from '../context/CategoryContext';
import { blogApi } from '../api/blogApi';
import { BlogCard } from '../components/BlogCard';
import { LiveTicker } from '../components/LiveTicker';
import { formatDate, calculateReadTime } from '../utils/helpers';
import {
  TrendingUp, SearchX, ArrowRight, ArrowUpRight, Loader2, Clock, Check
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
    d: 'Ship your story straight to its topic channel and the live archive.',
    items: ['Instant publishing', 'Channel distribution', 'Searchable archive'],
  },
  {
    n: '04',
    t: 'Grow',
    d: 'Build a readership with likes, bookmarks, comments, and events.',
    items: ['Likes and bookmarks', 'Reader discussions', 'Community events'],
  },
];

const SkeletonCard = () => (
  <div className="kx-skeleton-card" aria-hidden="true">
    <div className="kx-skeleton kx-skeleton--media" />
    <div className="kx-skeleton-body">
      <div className="kx-skeleton kx-skeleton--line kx-skeleton--w80" />
      <div className="kx-skeleton kx-skeleton--line kx-skeleton--w60" />
      <div className="kx-skeleton kx-skeleton--line kx-skeleton--w100" />
      <div className="kx-skeleton kx-skeleton--line kx-skeleton--w70" />
    </div>
  </div>
);

export const HomePage = ({ searchQuery, setSearchQuery }) => {
  const { categories } = useContext(CategoryContext);
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [searchParams, setSearchParams] = useSearchParams();

  const urlQuery = (searchParams.get('q') || searchQuery || '').trim();
  const isSearch = Boolean(urlQuery);

  useEffect(() => {
    const fetchBlogs = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await blogApi.getBlogs(0, 50);
        const fetchedBlogs = res?.content || (Array.isArray(res) ? res : []);
        setBlogs(fetchedBlogs);
      } catch (err) {
        console.error('Failed to load articles:', err);
        setError(err.response?.data?.message || 'Unable to load articles. Please try again later.');
        setBlogs([]);
      } finally {
        setLoading(false);
      }
    };
    fetchBlogs();
  }, []);

  const currentCategoryObj = categories.find((c) => c.slug === selectedCategory);

  const filteredBlogs = blogs.filter((blog) => {
    const q = urlQuery.toLowerCase();
    const matchesCategory = selectedCategory
      ? blog.category?.slug?.toLowerCase() === selectedCategory.toLowerCase() ||
        (currentCategoryObj && blog.category?.name?.toLowerCase() === currentCategoryObj.name.toLowerCase())
      : true;

    const matchesSearch = q
      ? (blog.title || '').toLowerCase().includes(q) ||
        (blog.summary || '').toLowerCase().includes(q) ||
        (blog.subCategoryName || '').toLowerCase().includes(q) ||
        (blog.category?.name || '').toLowerCase().includes(q) ||
        (blog.author?.fullName || blog.author?.name || blog.author?.username || '').toLowerCase().includes(q) ||
        (blog.tags || []).some((t) => (t.name || t || '').toLowerCase().includes(q))
      : true;

    return matchesCategory && matchesSearch;
  });

  const resetFilters = () => {
    setSelectedCategory(null);
    setSearchParams({});
    if (setSearchQuery) setSearchQuery('');
  };

  const handleTrendingClick = (term) => {
    setSelectedCategory(null);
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
      {/* 1. HERO */}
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

      {/* 2. LATEST STORIES */}
      <section className="kx-section" id="latest" aria-label="Latest stories">
        <div className="kx-container">
          <div className="kx-section-head">
            <div>
              <p className="kx-eyebrow">{isSearch ? 'Results' : 'Fresh from the community'}</p>
              <h2 className="kx-section-title">
                {isSearch ? 'Matching stories' : 'Latest stories'}
              </h2>
            </div>
            {!isSearch && (
              <Link to="/explore" className="kx-link-arrow">
                Browse all stories <ArrowRight size={15} />
              </Link>
            )}
          </div>

          {!isSearch && categories.length > 0 && (
            <div className="kx-filter-row" role="group" aria-label="Filter stories by topic">
              <button
                type="button"
                onClick={() => setSelectedCategory(null)}
                className={`kx-filter-pill ${!selectedCategory ? 'active' : ''}`}
              >
                All topics
              </button>
              {categories.slice(0, 7).map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSelectedCategory(c.slug)}
                  className={`kx-filter-pill ${selectedCategory === c.slug ? 'active' : ''}`}
                >
                  {c.name}
                </button>
              ))}
            </div>
          )}

          {loading ? (
            <div className="kx-story-grid" aria-label="Loading stories">
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
            </div>
          ) : filteredBlogs.length > 0 ? (
            <div className="kx-story-grid">
              {filteredBlogs.map((blog) => (
                <BlogCard key={blog.id} blog={blog} />
              ))}
            </div>
          ) : (
            <div className="kx-empty-state">
              <span className="kx-empty-icon"><SearchX size={26} /></span>
              <h3>{error ? 'Unable to load stories' : 'No stories match your search'}</h3>
              <p>
                {error || 'Try a different keyword or browse another topic channel. The archive is updated as new stories are published.'}
              </p>
              <button type="button" className="kx-btn kx-btn-primary" onClick={resetFilters}>
                {error ? 'Retry' : 'Reset filters'}
              </button>
            </div>
          )}
        </div>
      </section>

      {/* 3. TOPICS */}
      {!isSearch && categories.length > 0 && (
        <section className="kx-section kx-section--soft" aria-label="Browse topics">
          <div className="kx-container">
            <div className="kx-section-head">
              <div>
                <p className="kx-eyebrow">Browse the library</p>
                <h2 className="kx-section-title">Find your next read by topic</h2>
              </div>
              <p className="kx-section-note">
                Focused channels curated by editors and written by practitioners.
              </p>
            </div>

            <div className="kx-topic-grid">
              {categories.slice(0, 8).map((cat, idx) => (
                <Link key={cat.id} to={`/category/${cat.slug}`} className="kx-topic-card">
                  <span className="kx-topic-index">{String(idx + 1).padStart(2, '0')}</span>
                  <h3 className="kx-topic-name">{cat.name}</h3>
                  <p className="kx-topic-desc">{cat.description}</p>
                  <span className="kx-topic-foot">
                    <span>{(cat.subCategories || []).length} subtopics</span>
                    <ArrowUpRight size={16} aria-hidden="true" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 4. NEWSROOM & EVENTS */}
      {!isSearch && (
        <section className="kx-section" aria-label="Newsroom and events">
          <div className="kx-container">
            <div className="kx-newsroom">
              <div className="kx-newsroom-copy">
                <p className="kx-eyebrow kx-eyebrow--light">Newsroom and events</p>
                <h2 className="kx-newsroom-title">
                  The world moves fast.
                  <em>We keep you close.</em>
                </h2>
                <p className="kx-newsroom-text">
                  Breaking stories, sharp briefings, and a calendar of events worth showing up for.
                  Follow the Keryx newsroom and never read yesterday&rsquo;s news.
                </p>
                <div className="kx-newsroom-actions">
                  <Link to="/news" className="kx-btn kx-btn-accent">
                    Read the newsroom <ArrowRight size={15} />
                  </Link>
                  <Link to="/events" className="kx-btn kx-btn-ghost-light">
                    Browse events
                  </Link>
                </div>
              </div>

              <dl className="kx-newsroom-stats">
                <div>
                  <dt>Published stories</dt>
                  <dd>{blogs.length > 0 ? `${blogs.length}+` : 'New'}</dd>
                </div>
                <div>
                  <dt>Topic channels</dt>
                  <dd>{categories.length > 0 ? categories.length : 'New'}</dd>
                </div>
                <div>
                  <dt>Average read</dt>
                  <dd>5 min</dd>
                </div>
              </dl>
            </div>
          </div>
        </section>
      )}

      {/* 5. HOW IT WORKS */}
      {!isSearch && (
        <section className="kx-section kx-section--soft" aria-label="How Keryx works">
          <div className="kx-container">
            <div className="kx-section-head">
              <div>
                <p className="kx-eyebrow">How it works</p>
                <h2 className="kx-section-title">From first draft to published story</h2>
              </div>
              <Link to="/write" className="kx-btn kx-btn-secondary">
                Open the editor <ArrowRight size={15} />
              </Link>
            </div>

            <div className="kx-steps">
              {WORKFLOW_STEPS.map((step) => (
                <article key={step.n} className="kx-step">
                  <span className="kx-step-num">{step.n}</span>
                  <h3 className="kx-step-title">{step.t}</h3>
                  <p className="kx-step-desc">{step.d}</p>
                  <ul className="kx-step-list">
                    {step.items.map((item) => (
                      <li key={item}>
                        <Check size={13} aria-hidden="true" />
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

      {/* 6. WRITER CTA */}
      {!isSearch && (
        <section className="kx-cta-band" aria-label="Start writing">
          <div className="kx-container kx-cta-inner">
            <div className="kx-cta-copy">
              <p className="kx-eyebrow">For writers</p>
              <h2 className="kx-cta-title">Your next idea deserves a real audience.</h2>
              <p className="kx-cta-text">
                Create a free account, open the editor, and publish to readers who care about the
                same questions you do.
              </p>
            </div>
            <div className="kx-cta-actions">
              <Link to="/register" className="kx-btn kx-btn-primary kx-btn-lg">
                Create your account <ArrowRight size={16} />
              </Link>
              <Link to="/explore" className="kx-btn kx-btn-secondary kx-btn-lg">
                See what people read
              </Link>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

export default HomePage;
