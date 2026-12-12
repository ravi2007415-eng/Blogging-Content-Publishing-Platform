import React, { useState, useEffect } from 'react';
import { Radio, X } from 'lucide-react';
import { MOCK_TICKER_ITEMS } from '../mockData';

export const LiveTicker = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % MOCK_TICKER_ITEMS.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  if (!visible) return null;

  const currentItem = MOCK_TICKER_ITEMS[currentIndex];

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
