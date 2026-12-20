/** touchstack logo: a flowing signature with a brush underline and a spaced-out tagline. */
export function Logo({ className = '' }) {
  return (
    <div className={`text-center ${className}`}>
      <div className="relative inline-block -rotate-[5deg] font-[Pacifico,cursive] text-[50px] leading-[1.15] text-[#e4502a] sm:text-[68px]">
        touchstack
        <svg aria-hidden viewBox="0 0 400 30" preserveAspectRatio="none" className="absolute bottom-[-12px] left-[8%] h-4 w-[84%] sm:bottom-[-16px] sm:h-5">
          <path d="M4 20 C120 4 280 4 396 16" fill="none" stroke="#f08a5d" strokeWidth="5" strokeLinecap="round" />
        </svg>
      </div>
      <div className="mt-7 pl-[0.42em] text-[11px] font-semibold tracking-[0.42em] text-ink uppercase sm:mt-8 sm:text-[13px]">
        a wall of moments
      </div>
    </div>
  );
}
