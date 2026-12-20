import { Plus } from 'lucide-react';

/** Gold album-style photo corner; `className` places and rotates it. */
function PhotoCorner({ className }) {
  return <span aria-hidden className={`photo-corner absolute size-7 ${className}`} />;
}

/** Thin gold rule with a small heart in the middle. */
function Ornament() {
  return (
    <div aria-hidden className="mx-auto mt-4 flex w-40 items-center gap-3 text-[#b8955f]">
      <span className="h-px flex-1 bg-gradient-to-r from-transparent to-current opacity-60" />
      <svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor">
        <path d="M12 21C6 16.5 2.5 13.2 2.5 9.1 2.5 6 4.9 3.8 7.7 3.8c1.8 0 3.3.9 4.3 2.4 1-1.5 2.5-2.4 4.3-2.4 2.8 0 5.2 2.2 5.2 5.3 0 4.1-3.5 7.4-9.5 11.9z" />
      </svg>
      <span className="h-px flex-1 bg-gradient-to-l from-transparent to-current opacity-60" />
    </div>
  );
}

/** The welcome card that sits on top of the sample wall. */
export function IntroCard() {
  return (
    <section className="intro-card rise-in relative mx-4 w-full max-w-[540px] rounded-[10px] px-8 pt-11 pb-10 text-center text-ink sm:px-14 sm:pt-14 sm:pb-12">
      {/* Inner hairline mat, like a mounted print. */}
      <div aria-hidden className="pointer-events-none absolute inset-3 rounded-[6px] border border-[#c9ab7a]/45" />
      <PhotoCorner className="top-3 left-3" />
      <PhotoCorner className="top-3 right-3 rotate-90" />
      <PhotoCorner className="right-3 bottom-3 rotate-180" />
      <PhotoCorner className="bottom-3 left-3 -rotate-90" />

      <p className="font-hand text-[20px] leading-none whitespace-nowrap text-[#a0694a] sm:text-[26px]">
        <span className="text-[32px] sm:text-[44px]">touchstack</span> - a wall of moments
      </p>
      <Ornament />

      <h1 className="mt-5 font-serif text-[31px] leading-[1.14] tracking-[-0.01em] sm:text-[40px]">
        Every moment deserves <em className="text-[#8a5a3c]">a place</em> on your wall.
      </h1>
      <p className="mx-auto mt-4 max-w-[400px] text-[15.5px] leading-relaxed text-ink-soft">
        All your favorite moments, together on one digital wall.
      </p>

      <div className="mt-9 flex justify-center">
        {/* Not wired up yet — the creation flow comes next. */}
        <button type="button" disabled aria-disabled="true" className="intro-cta flex h-[52px] cursor-default items-center gap-3 rounded-full pr-7 pl-2 text-[15px] font-medium tracking-[0.01em] text-paper">
          <span className="grid size-9 place-items-center rounded-full bg-white/12 ring-1 ring-white/15">
            <Plus size={17} strokeWidth={2.4} />
          </span>
          Add Your First Moment
        </button>
      </div>
    </section>
  );
}
