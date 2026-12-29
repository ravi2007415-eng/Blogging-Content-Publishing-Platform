import React, { useState, useEffect, useContext } from 'react';
import { CategoryContext } from '../context/CategoryContext';
import { blogApi } from '../api/blogApi';
import { BlogCard } from '../components/BlogCard';
import { LiveTicker } from '../components/LiveTicker';
import { useReveal } from '../hooks/useReveal';
import { TrendingUp, SearchX, ArrowRight, Loader2 } from 'lucide-react';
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
    d: 'Start in the distraction-free Author Studio with structured formatting, tags, and topic mapping.',
    items: ['Rich editorial workspace', 'Topic & sub-channel tagging', 'Instant draft autosave'],
  },
  {
    n: '02',
    t: 'Refine',
    d: 'Preview reading time, cover imagery, and summaries before your article enters the live feed.',
    items: ['Cover preview & metadata', 'Curated summary snippets', 'Clean typography'],
  },
  {
    n: '03',
    t: 'Publish',
    d: 'Ship stories straight to category channels, breaking news tickers, and subscriber feeds.',
    items: ['High-speed Spring API', 'Real-time feed indexing', 'Searchable archives'],
  },
  {
    n: '04',
    t: 'Amplify',
    d: 'Build an engaged readership with comments, bookmarks, likes, and community events.',
    items: ['Reader bookmarks & likes', 'Threaded discussions', 'Channel discovery'],
  },
];

function RevealSection({ id, className, ariaLabel, children }) {
  const [ref, visible] = useReveal();
  return (
    <section
      id={id}
      ref={ref}
      className={`${className} reveal ${visible ? 'in' : ''}`}
      aria-label={ariaLabel}
    >
      {children}
    </section>
  );
}

export const HomePage = ({ searchQuery }) => {
  const { categories } = useContext(CategoryContext);
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedSubCategory, setSelectedSubCategory] = useState(null);
  const [searchParams, setSearchParams] = useSearchParams();

  const urlQuery = searchParams.get('q') || searchQuery || '';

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
    const q = urlQuery.trim().toLowerCase();
    const matchesCategory = selectedCategory
      ? blog.category?.slug?.toLowerCase() === selectedCategory.toLowerCase() ||
        (currentCategoryObj && blog.category?.name?.toLowerCase() === currentCategoryObj.name.toLowerCase())
      : true;

    const matchesSubCategory = selectedSubCategory
      ? blog.subCategoryName?.toLowerCase() === selectedSubCategory.toLowerCase()
      : true;

    const matchesSearch = q
      ? (blog.title || '').toLowerCase().includes(q) ||
        (blog.summary || '').toLowerCase().includes(q) ||
        (blog.subCategoryName || '').toLowerCase().includes(q) ||
        (blog.category?.name || '').toLowerCase().includes(q) ||
        (blog.author?.fullName || blog.author?.name || blog.author?.username || '').toLowerCase().includes(q) ||
        (blog.tags || []).some((t) => (t.name || t || '').toLowerCase().includes(q))
      : true;

    return matchesCategory && matchesSubCategory && matchesSearch;
  });

  const handleTrendingClick = (term) => {
    setSearchParams({ q: term });
  };

  const isFiltered = Boolean(selectedCategory || urlQuery.trim());

  return (
    <div className="home-page-bleed">
      {/* 1. HERO BAND (Full-bleed #F2F1F0 starting behind floating glass nav) */}
      {!isFiltered ? (
        <section id="home" className="targo-hero" aria-label="Hero">
          <div className="targo-hero-halo" aria-hidden="true" />

          {/* Original Geometric Orbital Editorial Visual */}
          <div className="targo-hero-visual" aria-hidden="true">
            <div className="targo-orbit-ring targo-orbit-ring--1" />
            <div className="targo-orbit-ring targo-orbit-ring--2" />
            <div className="targo-orbit-ring targo-orbit-ring--3" />
            <div className="targo-orbit-card">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                <span className="targo-quant" style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '0.18em', color: '#0a6f8c', textTransform: 'uppercase' }}>
                  Keryx Pulse
                </span>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#15bcdf' }} />
              </div>
              <div style={{ display: 'grid', gap: '8px' }}>
                <div style={{ height: '10px', width: '78%', background: '#12212e', opacity: 0.85 }} />
                <div style={{ height: '8px', width: '56%', background: 'rgba(18,33,46,0.2)' }} />
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px', marginTop: '8px' }}>
                  <div style={{ height: '38px', background: 'rgba(18,33,46,0.06)' }} />
                  <div style={{ height: '38px', background: 'rgba(21,188,223,0.22)', border: '1px solid rgba(21,188,223,0.5)' }} />
                  <div style={{ height: '38px', background: 'rgba(18,33,46,0.06)' }} />
                </div>
                <div style={{ display: 'flex', alignItems: 'flex-end', gap: '5px', height: '36px', marginTop: '6px' }}>
                  {[35, 58, 44, 72, 60, 88, 96].map((h, idx) => (
                    <div
                      key={idx}
                      style={{
                        flex: 1,
                        height: `${h}%`,
                        background: idx === 6 ? '#15bcdf' : 'rgba(18, 33, 46, 0.14)',
                        borderRadius: '2px',
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="targo-scrim" aria-hidden="true" />

          <div className="targo-hero-inner">
            <LiveTicker />

            <h1 className="targo-headline">
              <span className="t-line">Publish</span>
              <span className="t-line">Your</span>
              <span className="t-line">Stories</span>
              <span className="t-line t-indent">And</span>
              <span className="t-line t-indent">Bold</span>
              <span className="t-line t-indent t-accent">Ideas</span>
            </h1>

            <div className="targo-cta-row">
              <p className="targo-hero-sub">
                The high-speed digital publication platform for engineers, researchers, and creators
                across AI, software engineering, cloud systems, science, and culture.
              </p>

              <div className="targo-hero-actions">
                <Link to="/write" className="targo-cta">
                  Start writing <span className="targo-cta-dash" aria-hidden="true" />
                </Link>
                <Link to="/explore" className="targo-btn">
                  Explore channels <span aria-hidden="true">→</span>
                </Link>
              </div>
            </div>

            <div className="targo-trending-bar">
              <div className="targo-trending-label">
                <TrendingUp size={14} color="#0a6f8c" />
                <span>Trending Topics</span>
              </div>
              {TRENDING_SEARCHES.map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => handleTrendingClick(term)}
                  className="targo-chip"
                >
                  #{term}
                </button>
              ))}
            </div>
          </div>
        </section>
      ) : (
        <section className="targo-filter-hero" aria-label="Active search or filter">
          <div className="targo-container">
            <LiveTicker />
            <p className="targo-eyebrow" style={{ marginTop: '24px' }}>
              {urlQuery ? 'Search Results' : 'Topic Channel'}
            </p>
            <h1 className="targo-title" style={{ fontSize: 'clamp(36px, 5vw, 64px)' }}>
              {urlQuery ? (
                <>
                  Results for <span className="t-accent">“{urlQuery}”</span>
                </>
              ) : (
                <>
                  {currentCategoryObj?.name}
                  {selectedSubCategory ? (
                    <>
                      {' '}
                      <span className="t-accent">/ {selectedSubCategory}</span>
                    </>
                  ) : null}
                </>
              )}
            </h1>
          </div>
        </section>
      )}

      {/* 2. FEATURED & EDITORIAL STORIES (#FFFFFF) */}
      {!isFiltered && (
        <RevealSection
          id="featured"
          className="targo-band-white targo-band-bordered"
          ariaLabel="Featured and editorial stories"
        >
          <div className="targo-container">
            <p className="targo-eyebrow">Curated publications</p>
            <div className="targo-section-head">
              <h2 className="targo-title">
                Featured<br />
                <span className="t-accent">Stories</span>
              </h2>
              <p className="targo-lead" style={{ maxWidth: '380px' }}>
                Hand-picked technical deep dives, architecture breakdowns, and creator essays.
              </p>
            </div>

            {loading ? (
              <div className="targo-lead" style={{ marginTop: '36px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Loader2 size={18} className="animate-spin" />
                <span>Loading curated stories…</span>
              </div>
            ) : (
              <div className="targo-grid-3">
                {blogs.slice(0, 3).map((blog) => (
                  <BlogCard key={`featured-grid-${blog.id}`} blog={blog} />
                ))}
              </div>
            )}
          </div>
        </RevealSection>
      )}

      {/* 3. EDITORIAL SPOTLIGHT (#F2F1F0) */}
      {!isFiltered && (
        <RevealSection
          id="spotlight"
          className="targo-band targo-band-bordered"
          ariaLabel="Editorial spotlight"
        >
          <div className="targo-container">
            <p className="targo-eyebrow">Editor recommendations</p>
            <div className="targo-section-head">
              <h2 className="targo-title">
                Editorial<br />
                <span className="t-accent">Spotlight</span>
              </h2>
              <Link to="/news" className="targo-btn targo-btn-cyan">
                Read Breaking News →
              </Link>
            </div>
            <p className="targo-lead" style={{ marginTop: '20px', maxWidth: '620px' }}>
              Essential perspectives from engineering leaders, system designers, and independent
              researchers across the Keryx network.
            </p>

            <div className="targo-grid-3">
              {blogs.slice(3, 6).map((blog) => (
                <BlogCard key={`spotlight-grid-${blog.id}`} blog={blog} />
              ))}
            </div>
          </div>
        </RevealSection>
      )}

      {/* 4. LATEST PUBLISHING FEED (#FFFFFF) */}
      <RevealSection
        id="feed"
        className="targo-band-white targo-band-bordered"
        ariaLabel="Latest publishing feed"
      >
        <div className="targo-container">
          <p className="targo-eyebrow">Live publishing feed</p>
          <div className="targo-section-head">
            <h2 className="targo-title">
              {isFiltered ? (
                <>
                  Filtered<br />
                  <span className="t-accent">Articles</span>
                </>
              ) : (
                <>
                  Latest<br />
                  <span className="t-accent">Articles</span>
                </>
              )}
            </h2>

            <div className="targo-filter-pills" role="group" aria-label="Filter articles by category">
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory(null);
                  setSelectedSubCategory(null);
                }}
                className={`targo-pill-btn ${!selectedCategory ? 'active' : ''}`}
              >
                All Topics
              </button>
              {categories.slice(0, 6).map((c) => (
                <button
                  key={`cat-pill-${c.id}`}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(c.slug);
                    setSelectedSubCategory(null);
                  }}
                  className={`targo-pill-btn ${selectedCategory === c.slug ? 'active' : ''}`}
                >
                  {c.name}
                </button>
              ))}
            </div>
          </div>

          {filteredBlogs.length > 0 ? (
            <div className="targo-grid-3">
              {filteredBlogs.map((blog) => (
                <BlogCard key={blog.id} blog={blog} />
              ))}
            </div>
          ) : (
            <div
              className="targo-card"
              style={{
                marginTop: '40px',
                padding: '56px 24px',
                textAlign: 'center',
              }}
            >
              <SearchX size={44} color="#0a6f8c" style={{ margin: '0 auto 12px' }} />
              <h3 className="targo-quant" style={{ fontSize: '22px', textTransform: 'uppercase' }}>
                {error ? 'Unable to load articles' : 'No articles match your query'}
              </h3>
              <p className="targo-lead" style={{ marginTop: '8px', fontSize: '15px' }}>
                {error || 'Try adjusting your search keywords or selecting another topic channel.'}
              </p>
              <button
                type="button"
                className="targo-btn"
                style={{ marginTop: '22px' }}
                onClick={() => {
                  setSelectedCategory(null);
                  setSelectedSubCategory(null);
                  setSearchParams({});
                }}
              >
                Reset All Filters
              </button>
            </div>
          )}
        </div>
      </RevealSection>

      {/* 5. EXPLORE CONTENT CHANNELS (#F2F1F0 — TargoServices grid style) */}
      {!isFiltered && (
        <RevealSection
          id="channels"
          className="targo-band targo-band-bordered"
          ariaLabel="Explore content channels"
        >
          <div className="targo-container">
            <p className="targo-eyebrow">Content channels</p>
            <h2 className="targo-title">
              Explore<br />
              <span className="t-accent">Topics</span>
            </h2>
            <p className="targo-lead" style={{ marginTop: '20px', maxWidth: '620px' }}>
              Every discipline organized into focused editorial hubs. Follow what matters now and
              discover adjacent domains as you grow.
            </p>

            <div className="targo-grid-3">
              {categories.slice(0, 5).map((cat, idx) => (
                <article key={cat.id} className="targo-card targo-service-card">
                  <div className="targo-service-head">
                    <span className="targo-num" style={{ fontSize: '22px' }}>
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="targo-service-tag">
                      {cat.subCategories?.length || 0} Subtopics
                    </span>
                  </div>
                  <h3 className="targo-service-title">{cat.name}</h3>
                  <p className="targo-lead" style={{ marginTop: '12px', fontSize: '15px', flex: 1 }}>
                    {cat.description}
                  </p>
                  <Link to={`/category/${cat.slug}`} className="targo-service-link">
                    <span>Explore {cat.name}</span>
                    <ArrowRight size={15} />
                  </Link>
                </article>
              ))}

              {/* 6th CTA tile matching reference dark card */}
              <article className="targo-card targo-card--dark targo-service-card" style={{ justifyContent: 'space-between' }}>
                <div>
                  <span className="targo-num" style={{ fontSize: '22px', color: '#15bcdf' }}>+</span>
                  <h3 className="targo-service-title" style={{ color: '#ffffff' }}>
                    Browse All<br />Channels
                  </h3>
                  <p className="targo-lead" style={{ marginTop: '12px', fontSize: '15px', color: 'rgba(255,255,255,0.75)' }}>
                    Explore all {categories.length} topic hubs, sub-categories, and curated reading
                    paths across Keryx.
                  </p>
                </div>
                <Link to="/explore" className="targo-btn targo-btn-cyan" style={{ marginTop: '24px' }}>
                  View all channels <span aria-hidden="true">→</span>
                </Link>
              </article>
            </div>
          </div>
        </RevealSection>
      )}

      {/* 6. PUBLISHING WORKFLOW (#FFFFFF — TargoProcess 4-step band) */}
      {!isFiltered && (
        <RevealSection
          id="workflow"
          className="targo-band-white targo-band-bordered"
          ariaLabel="Publishing workflow"
        >
          <div className="targo-container">
            <p className="targo-eyebrow">How Keryx works</p>
            <div className="targo-section-head">
              <h2 className="targo-title">
                Simple<br />
                <span className="t-accent">Publishing</span>
              </h2>
              <Link to="/write" className="targo-btn">
                Open Author Studio →
              </Link>
            </div>
            <p className="targo-lead" style={{ marginTop: '20px', maxWidth: '580px' }}>
              From initial outline to live global distribution in four crisp steps.
            </p>

            <div className="targo-grid-4">
              <div className="targo-process-line" aria-hidden="true" />
              {WORKFLOW_STEPS.map((step) => (
                <article key={step.n} className="targo-card" style={{ padding: '28px', position: 'relative' }}>
                  <div className="targo-step-badge">{step.n}</div>
                  <h3 className="targo-quant" style={{ marginTop: '22px', fontSize: '20px', textTransform: 'uppercase' }}>
                    {step.t}
                  </h3>
                  <p className="targo-lead" style={{ marginTop: '10px', fontSize: '14px' }}>
                    {step.d}
                  </p>
                  <ul className="targo-checklist">
                    {step.items.map((item) => (
                      <li key={item}>
                        <span className="targo-checklist-dot" aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        </RevealSection>
      )}
    </div>
  );
};

export default HomePage;
