import React, { useState, useEffect } from 'react';
import { Radio, X } from 'lucide-react';
import { newsApi } from '../api/newsApi';

export const LiveTicker = () => {
  const [items, setItems] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const loadTicker = async () => {
      try {
        let news = await newsApi.getBreakingNews();
        if (!news || news.length === 0) {
          news = await newsApi.getLatestNews(5);
        }
        if (cancelled) return;
        const mapped = (news || []).slice(0, 5).map((n) => ({
          id: n.id,
          tag: n.categoryName || 'NEWS',
          text: n.title,
        }));
        setItems(mapped);
      } catch (err) {
        // Ticker is non-critical; fail silently when backend is unreachable.
        if (!cancelled) setItems([]);
      }
    };
    loadTicker();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (items.length <= 1) return undefined;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % items.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [items.length]);

  if (!visible || items.length === 0) return null;

  const currentItem = items[currentIndex % items.length];
  if (!currentItem) return null;

  return (
    <div className="targo-ticker" role="status" aria-live="polite">
      <div className="targo-ticker-badge">
        <Radio size={12} />
        <span>Live</span>
      </div>
      <div className="targo-ticker-content">
        <span className="targo-ticker-tag">{currentItem.tag}</span>
        <span className="targo-ticker-text">{currentItem.text}</span>
      </div>
      <button
        type="button"
        className="targo-ticker-close"
        onClick={() => setVisible(false)}
        title="Dismiss Ticker"
        aria-label="Dismiss live updates"
      >
        <X size={14} />
      </button>
    </div>
  );
};

export default LiveTicker;
