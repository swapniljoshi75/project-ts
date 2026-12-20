import { useId } from 'react';

/** touchstack app icon: a tilted red-orange polaroid with "ts" on the photo. */
export function LogoMark({ size = 64 }) {
  const gradient = useId();
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden className="shrink-0 overflow-visible drop-shadow-[0_6px_10px_rgba(180,60,20,0.25)]">
      <defs>
        <linearGradient id={gradient} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f7774a" />
          <stop offset="1" stopColor="#dc4524" />
        </linearGradient>
      </defs>
      <g transform="rotate(-8 32 32)">
        <rect x="8" y="4" width="48" height="56" rx="3" fill="#fff" stroke="#f1d5c8" strokeWidth="0.8" />
        <rect x="13" y="9" width="38" height="36" rx="1.5" fill={`url(#${gradient})`} />
        <text x="32" y="35" textAnchor="middle" fontFamily="Pacifico, cursive" fontSize="19" fill="#fff">
          ts
        </text>
      </g>
    </svg>
  );
}

/** Full touchstack lockup: polaroid mark and handwritten name on a taped paper label. */
export function Logo({ className = '' }) {
  return (
    <div className={`flex ${className}`}>
      <div className="relative -rotate-3 bg-white px-7 pt-5 pb-4 text-center shadow-[0_2px_4px_rgba(40,20,10,.08),0_18px_36px_-16px_rgba(40,20,10,.4)] sm:px-11">
        <span className="wall-tape" style={{ '--tape': '#f7a07b', width: 96, marginLeft: -48, top: -12, rotate: '3deg' }} />
        <div className="flex items-center gap-3 sm:gap-4">
          <LogoMark size={56} />
          <div>
            <div className="font-hand text-[50px] leading-none font-bold text-[#e4502a] sm:text-[64px]">touchstack</div>
            <div className="mt-1 pl-[0.4em] text-[9.5px] font-semibold tracking-[0.4em] text-ink uppercase sm:text-[11px]">a wall of moments</div>
          </div>
        </div>
      </div>
    </div>
  );
}
