/** touchstack logo: a flowing script signature with a fine underline and a spaced-out tagline. */
export function Logo({ className = '' }) {
  return (
    <div className={`text-center ${className}`}>
      <div className="relative inline-block -rotate-[5deg] font-['Great_Vibes',cursive] text-[60px] leading-[1.15] text-[#e4502a] sm:text-[82px]">
        touchstack
        <svg aria-hidden viewBox="0 0 400 30" preserveAspectRatio="none" className="absolute bottom-[-4px] left-[8%] h-4 w-[84%] sm:bottom-[-6px] sm:h-5">
          <path d="M4 20 C120 4 280 4 396 16" fill="none" stroke="#f08a5d" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      </div>
      <div className="mt-5 pl-[0.42em] text-[11px] font-semibold tracking-[0.42em] text-ink uppercase sm:mt-6 sm:text-[13px]">
        a wall of moments
      </div>
    </div>
  );
}
