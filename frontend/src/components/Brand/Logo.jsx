/** touchstack logo: a tilted handwritten wordmark with a signature swash and a spaced-out tagline. */
export function Logo({ className = '' }) {
  return (
    <div className={`text-center ${className}`}>
      <div className="relative inline-block -rotate-[5deg] font-hand text-[54px] leading-[1.1] font-semibold text-[#e4502a] sm:text-[86px]">
        touchstack
        <svg aria-hidden viewBox="0 0 400 40" preserveAspectRatio="none" className="absolute bottom-[-10px] left-[2%] h-5 w-[96%] sm:bottom-[-14px] sm:h-7">
          <path d="M4 34 C100 14 250 6 396 10 C392 13 380 14 360 14 C250 15 110 24 4 34 Z" fill="#e4502a" />
        </svg>
      </div>
      <div className="logo-tagline mt-5 pl-[0.42em] text-[11px] font-semibold tracking-[0.42em] text-ink uppercase sm:mt-7 sm:text-[13px]">
        a wall of moments
      </div>
    </div>
  );
}
