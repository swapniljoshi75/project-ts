import { Plus } from 'lucide-react';

/** The welcome card that sits on top of the sample wall. */
export function IntroCard() {
  return (
    <section className="intro-card rise-in relative mx-4 w-full max-w-[560px] overflow-hidden rounded-[28px] px-8 pt-12 pb-11 text-center sm:px-14 sm:pt-14 sm:pb-12">
      {/* Soft warm light washing down from the top. */}
      <div aria-hidden className="intro-glow pointer-events-none absolute -top-40 left-1/2 h-80 w-[130%] -translate-x-1/2" />

      <div className="relative">
        <p className="font-hand text-[22px] leading-none text-[#e4502a] sm:text-[28px]">a wall of moments</p>
        <p className="font-hand mt-2 inline-block -rotate-6 text-[52px] leading-none text-[#e4502a] sm:text-[72px]">touchstack</p>

        <h1 className="mt-5 font-serif text-[27px] leading-[1.16] tracking-[-0.01em] text-ink sm:text-[34px]">
          Every moment deserves <em className="whitespace-nowrap text-[#e4502a]">a place</em> on your wall.
        </h1>
        <p className="mx-auto mt-4 max-w-[400px] text-[15.5px] leading-relaxed text-ink-soft">
          All your favorite moments, together on one digital wall.
        </p>

        <div className="mt-9 flex justify-center">
          {/* Not wired up yet — the creation flow comes next. */}
          <button type="button" disabled aria-disabled="true" className="intro-cta flex h-[54px] cursor-default items-center gap-3 rounded-full pr-7 pl-2 text-[15px] font-semibold text-white">
            <span className="grid size-[38px] place-items-center rounded-full bg-white/20 text-white ring-1 ring-white/25">
              <Plus size={17} strokeWidth={2.4} />
            </span>
            Add Your First Moment
          </button>
        </div>
      </div>
    </section>
  );
}
