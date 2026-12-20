export function Logo() {
  return (
    <svg width="34" height="34" viewBox="0 0 64 64" aria-hidden className="shrink-0">
      <rect width="64" height="64" rx="16" fill="#2b2420" />
      <g transform="rotate(-7 32 32)">
        <rect x="15" y="12" width="34" height="40" rx="2" fill="#fbf7f0" />
        <rect x="19" y="16" width="26" height="24" fill="#e8a87c" />
        <circle cx="38" cy="23" r="4" fill="#fbe3b8" />
        <path d="M19 40 L28 30 L34 35 L38 32 L45 40Z" fill="#b5674a" />
      </g>
      <rect x="26" y="7" width="13" height="6" rx="1" fill="rgba(236,222,190,.9)" transform="rotate(-10 32 10)" />
    </svg>
  );
}

export function Header() {
  return (
    <header className="relative z-40 flex h-16 shrink-0 items-center border-b border-black/[0.06] bg-cream/90 px-3 backdrop-blur-md sm:px-5">
      <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
        <Logo />
        <div className="min-w-0 leading-tight">
          <div className="truncate font-serif text-[19px] tracking-[-0.01em] text-ink sm:text-[21px]">Life Moments</div>
          <div className="hidden truncate text-[11.5px] text-ink-soft sm:block">Every moment deserves a place.</div>
        </div>
      </div>
    </header>
  );
}
