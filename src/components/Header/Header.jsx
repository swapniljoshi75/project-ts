/** touchstack mark: a warm-orange polaroid with "ts" on the photo. */
export function Logo({ size = 38 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden className="shrink-0 overflow-visible drop-shadow-[0_2px_3px_rgba(120,60,20,0.25)]">
      <defs>
        <linearGradient id="ts-photo" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f6a15f" />
          <stop offset="1" stopColor="#d9692e" />
        </linearGradient>
      </defs>
      <g transform="rotate(-6 32 32)">
        <rect x="9" y="6" width="46" height="54" rx="3" fill="#fffaf3" stroke="#efd9c4" strokeWidth="1" />
        <rect x="14" y="11" width="36" height="36" rx="1.5" fill="url(#ts-photo)" />
        <text
          x="32"
          y="36.5"
          textAnchor="middle"
          fill="#fffaf3"
          fontFamily="'Inter Variable', Inter, Arial, sans-serif"
          fontSize="21"
          fontWeight="700"
          letterSpacing="-0.5"
        >
          ts
        </text>
      </g>
      <rect x="24" y="1.5" width="16" height="7" rx="1" fill="#f3c9a3" opacity="0.9" transform="rotate(-10 32 5)" />
    </svg>
  );
}

export function Header() {
  return (
    <header className="relative z-40 flex h-16 shrink-0 items-center border-b border-black/[0.06] bg-cream/90 px-3 backdrop-blur-md sm:px-5">
      <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
        <Logo />
        <div className="min-w-0 leading-tight">
          <div className="truncate font-serif text-[21px] tracking-[-0.01em] text-brand-deep sm:text-[23px]">touchstack</div>
          <div className="hidden truncate text-[11.5px] text-ink-soft sm:block">Every moment deserves a place.</div>
        </div>
      </div>
    </header>
  );
}
