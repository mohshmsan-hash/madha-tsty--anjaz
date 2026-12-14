import React, { useState } from 'react';

const FALLBACK_SVG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" fill="none">
      <rect width="400" height="400" fill="#f8f5f0"/>
      <circle cx="200" cy="175" r="56" fill="#ffe5cb"/>
      <path d="M172 170V162a28 28 0 0 1 56 0v8" stroke="#c47d2b" stroke-width="6" stroke-linecap="round"/>
      <rect x="160" y="170" width="80" height="62" rx="14" stroke="#8c2c16" stroke-width="6" fill="#fff"/>
      <text x="200" y="285" text-anchor="middle" fill="#8c2c16" font-family="sans-serif" font-size="22" font-weight="bold">وافي … سوقك الكافي</text>
    </svg>`
  );

export function SafeImage({ src, alt, className = '', loading = 'lazy', ...rest }) {
  const [failed, setFailed] = useState(false);

  return (
    <img
      src={failed || !src ? FALLBACK_SVG : src}
      alt={alt || 'منتج وافي'}
      loading={loading}
      onError={() => setFailed(true)}
      className={className}
      {...rest}
    />
  );
}
