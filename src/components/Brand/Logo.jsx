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

/** Full touchstack lockup: polaroid mark, two-tone wordmark and tagline. */
export function Logo({ className = '' }) {
  return (
    <div className={`flex items-center gap-3.5 sm:gap-5 ${className}`}>
      <LogoMark size={64} />
      <div className="text-left">
        <div className="font-serif text-[40px] leading-none font-semibold tracking-[-0.02em] text-ink sm:text-[50px]">
          touch<span className="text-[#e4502a]">stack</span>
        </div>
        <div className="font-hand mt-1 pl-0.5 text-[20px] leading-none text-[#e4502a] sm:text-[22px]">a wall of moments</div>
      </div>
    </div>
  );
}
