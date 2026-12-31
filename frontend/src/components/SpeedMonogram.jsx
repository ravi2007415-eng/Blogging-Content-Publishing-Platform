import React from 'react';

export const SpeedMonogram = ({ size = 22, className = '' }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`speed-monogram ${className}`}
      style={{ verticalAlign: 'middle' }}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="keryxSpeedGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#3aafa9" />
          <stop offset="100%" stopColor="#2b7a78" />
        </linearGradient>
        <linearGradient id="keryxWingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#6cc3be" />
          <stop offset="100%" stopColor="#3aafa9" />
        </linearGradient>
      </defs>

      {/* Stylized Monogram "K" (outline) */}
      <path
        d="M 28 16 L 46 16 L 34 50 L 74 16 L 98 16 L 58 52 L 92 84 L 68 84 L 38 56 L 32 84 L 14 84 Z"
        stroke="url(#keryxSpeedGrad)"
        strokeWidth="4.5"
        strokeLinejoin="round"
        fill="none"
      />
      <path d="M 10 34 L 24 34" stroke="url(#keryxWingGrad)" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M 6 52 L 22 52" stroke="url(#keryxWingGrad)" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M 12 70 L 24 70" stroke="url(#keryxWingGrad)" strokeWidth="3.5" strokeLinecap="round" />
    </svg>
  );
};

export default SpeedMonogram;
