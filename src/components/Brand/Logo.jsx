/** touchstack logo: a flowing script wordmark over a spaced-out tagline. */
export function Logo({ className = '' }) {
  return (
    <div className={`text-center ${className}`}>
      <div className="font-['Satisfy',cursive] text-[58px] leading-[1.15] text-[#e4502a] sm:text-[78px]">touchstack</div>
      <div className="mt-3 pl-[0.42em] text-[11px] font-semibold tracking-[0.42em] text-ink uppercase sm:mt-4 sm:text-[13px]">
        a wall of moments
      </div>
    </div>
  );
}
