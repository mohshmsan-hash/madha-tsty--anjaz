import React from 'react';

export function WafiLogo({ compact = false, light = false }) {
  return (
    <div className="flex items-center gap-2 select-none">
      {/* Geometric Arabic Shopping Crest Icon */}
      <div
        className={`relative flex items-center justify-center rounded-xl shadow-sm shrink-0 ${
          compact ? 'w-9 h-9' : 'w-10 h-10 sm:w-11 sm:h-11'
        } bg-gradient-to-br from-[#c47d2b] via-[#b06a1f] to-[#8c2c16] text-white`}
      >
        <svg viewBox="0 0 36 36" className="w-6 h-6" fill="none" aria-hidden="true">
          <path
            d="M11 12.5V10a7 7 0 0 1 14 0v2.5"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <rect
            x="6.5"
            y="12.5"
            width="23"
            height="17.5"
            rx="4.5"
            fill="currentColor"
            fillOpacity="0.16"
            stroke="currentColor"
            strokeWidth="2.2"
          />
          <path
            d="M12.5 19.5c1.5 3 4 4.5 5.5 4.5s4-1.5 5.5-4.5"
            stroke="#ffe5cb"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <circle cx="18" cy="17" r="1.6" fill="#ffe5cb" />
        </svg>
      </div>

      {!compact && (
        <div className="flex flex-col leading-tight">
          <div className="flex items-baseline gap-1">
            <span
              className={`text-lg sm:text-xl font-extrabold tracking-tight ${
                light ? 'text-white' : 'text-[#2c140a]'
              }`}
            >
              وافي
            </span>
            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-[#ffe5cb] text-[#8c2c16]">
              سوق
            </span>
          </div>
          <span
            className={`text-[10px] sm:text-[11px] font-medium ${
              light ? 'text-amber-100/90' : 'text-[#8c2c16]'
            }`}
          >
            سوقك الكافي
          </span>
        </div>
      )}
    </div>
  );
}
