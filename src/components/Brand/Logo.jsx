/** touchstack logo: an editorial italic serif wordmark with a ruled tagline. */
export function Logo({ className = '' }) {
  return (
    <div className={`text-center ${className}`}>
      <div className="font-serif text-[50px] leading-none font-semibold tracking-[-0.01em] text-ink italic sm:text-[66px]">
        touch<span className="text-[#e4502a]">stack</span>
      </div>
      <div className="mt-3.5 flex items-center justify-center gap-3 text-[10.5px] font-semibold tracking-[0.3em] whitespace-nowrap sm:gap-3.5 sm:tracking-[0.42em] text-[#e4502a] uppercase sm:text-[12px]">
        <span aria-hidden className="h-px w-6 bg-current opacity-50 sm:w-11" />
        <span className="pl-[0.3em] sm:pl-[0.42em]">a wall of moments</span>
        <span aria-hidden className="h-px w-6 bg-current opacity-50 sm:w-11" />
      </div>
    </div>
  );
}
