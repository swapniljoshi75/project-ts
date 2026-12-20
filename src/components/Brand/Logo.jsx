/** touchstack logo: the name handwritten on a taped paper label. */
export function Logo({ className = '' }) {
  return (
    <div className={`flex ${className}`}>
      <div className="relative -rotate-3 bg-white px-9 pt-5 pb-4 text-center shadow-[0_2px_4px_rgba(40,20,10,.08),0_18px_36px_-16px_rgba(40,20,10,.4)] sm:px-11">
        <span className="wall-tape" style={{ '--tape': '#f7a07b', width: 96, marginLeft: -48, top: -12, rotate: '3deg' }} />
        <div className="font-hand text-[56px] leading-none font-bold text-[#e4502a] sm:text-[72px]">touchstack</div>
        <div className="mt-1.5 pl-[0.4em] text-[10.5px] font-semibold tracking-[0.4em] text-ink uppercase sm:text-[12px]">a wall of moments</div>
      </div>
    </div>
  );
}
