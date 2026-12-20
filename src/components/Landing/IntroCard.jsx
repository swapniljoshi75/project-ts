import { Plus } from 'lucide-react';

/** The welcome card that sits on top of the sample wall. */
export function IntroCard() {
  return (
    <section className="intro-card rise-in relative mx-4 w-full max-w-[560px] overflow-hidden rounded-[28px] px-8 pt-12 pb-11 text-center sm:px-14 sm:pt-14 sm:pb-12">
      {/* Warm glow, like lamplight on a dark wall. */}
      <div aria-hidden className="intro-glow pointer-events-none absolute -top-40 left-1/2 h-80 w-[130%] -translate-x-1/2" />

      <div className="relative">
        <p className="font-hand text-[20px] leading-none whitespace-nowrap text-[#d9b99a] sm:text-[26px]">
          <span className="text-[34px] text-[#f3c9a0] sm:text-[46px]">touchstack</span> - a wall of moments
        </p>

        <h1 className="mt-6 font-serif text-[31px] leading-[1.14] tracking-[-0.01em] text-[#fbf4ea] sm:text-[42px]">
          Every moment deserves <em className="text-[#f0b98a]">a place</em> on your wall.
        </h1>
        <p className="mx-auto mt-4 max-w-[400px] text-[15.5px] leading-relaxed text-[#c9bcae]">
          All your favorite moments, together on one digital wall.
        </p>

        <div className="mt-9 flex justify-center">
          {/* Not wired up yet — the creation flow comes next. */}
          <button type="button" disabled aria-disabled="true" className="intro-cta flex h-[54px] cursor-default items-center gap-3 rounded-full pr-7 pl-2 text-[15px] font-semibold text-ink">
            <span className="grid size-[38px] place-items-center rounded-full bg-ink text-[#fbf4ea]">
              <Plus size={17} strokeWidth={2.4} />
            </span>
            Add Your First Moment
          </button>
        </div>
      </div>
    </section>
  );
}
