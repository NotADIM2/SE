import React from 'react';

export default function Logo({ size = 36, showText = true }) {
  return (
    <span className="brand" style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        style={{ flexShrink: 0 }}
      >
        <defs>
          <linearGradient id="seLogoGrad" x1="8" y1="6" x2="56" y2="58" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#2563eb" />
            <stop offset="100%" stopColor="#1d4ed8" />
          </linearGradient>
        </defs>
        <rect x="4" y="4" width="56" height="56" rx="14" fill="url(#seLogoGrad)" />
        <path
          d="M21 17h16l8 8v21a3 3 0 0 1-3 3H21a3 3 0 0 1-3-3V20a3 3 0 0 1 3-3Z"
          fill="#ffffff"
          fillOpacity="0.16"
          stroke="#ffffff"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path
          d="M37 17v8h8"
          stroke="#ffffff"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M25 35.5 29.5 40 39 30"
          stroke="#ffffff"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {showText && (
        <span className="brand-text">
          Simple<span className="brand-accent">Exam</span>
          <sup className="brand-tm">™</sup>
        </span>
      )}
    </span>
  );
}
