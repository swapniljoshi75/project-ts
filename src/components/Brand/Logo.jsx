/** touchstack logo: a tilted handwritten wordmark with a signature swash. Size it with a text size class. */
export function Logo({ className = '' }) {
  return (
    <div className={`relative inline-block -rotate-[5deg] font-hand leading-[1.1] font-semibold text-[#e4502a] ${className}`}>
      touchstack
      <svg aria-hidden viewBox="0 0 400 40" preserveAspectRatio="none" className="absolute bottom-[-0.16em] left-[2%] h-[0.32em] w-[96%]">
        <path d="M4 34 C100 14 250 6 396 10 C392 13 380 14 360 14 C250 15 110 24 4 34 Z" fill="#e4502a" />
      </svg>
    </div>
  );
}
