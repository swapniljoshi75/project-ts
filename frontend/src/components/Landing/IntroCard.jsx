import { WandSparkles } from 'lucide-react';
import { Logo } from '../Brand/Logo';

/** The welcome card that sits on top of the sample wall. */
export function IntroCard() {
  return (
    <section className="intro-card rise-in relative mx-4 w-full max-w-[393px] sm:max-w-[560px] sm:max-lg:scale-[0.85] overflow-hidden rounded-[28px] px-6 pt-7 pb-7 text-center sm:px-14 sm:pt-11 sm:pb-10">
      {/* Soft warm light washing down from the top. */}
      <div aria-hidden className="intro-glow pointer-events-none absolute -top-40 left-1/2 h-80 w-[130%] -translate-x-1/2" />

      <div className="relative">
        <Logo />

        <WallHeading className="mt-5 sm:mt-7" />
        {/* Hidden on phones, so the card covers less of the wall. */}
        <p className="mx-auto mt-3 hidden max-w-[400px] sm:block text-[14.5px] sm:mt-4 sm:text-[15.5px] leading-relaxed text-ink-soft">
          {/* If it doesn't fit on one line, it breaks only after the comma. */}
          <span className="whitespace-nowrap">All your favorite moments,</span>{' '}
          <span className="whitespace-nowrap">together on one digital wall.</span>
        </p>

        <div className="mt-6 flex justify-center sm:mt-8">
          <DesignButton />
        </div>
      </div>
    </section>
  );
}

/** "Every moment deserves a place on your wall." On the card (wide screens) or on the bare wall (smaller screens). */
export function WallHeading({ className = '' }) {
  return (
    <h1 className={`wall-heading font-serif text-[24px] leading-[1.25] tracking-[-0.01em] text-ink sm:text-[34px] lg:leading-[1.16] text-center ${className}`}>
      Every moment deserves<br /> <em className="whitespace-nowrap text-[#e4502a]">a place</em> on your wall.
    </h1>
  );
}

/** The main button. Not wired up yet: the creation flow comes next. */
export function DesignButton() {
  return (
    <button type="button" disabled aria-disabled="true" className="intro-cta flex h-[50px] sm:h-[54px] cursor-default items-center gap-3 rounded-full pr-7 pl-2 text-[15px] font-semibold text-white">
      <span className="grid size-[38px] place-items-center rounded-full bg-white/20 text-white ring-1 ring-white/25">
        <WandSparkles size={17} strokeWidth={2.2} />
      </span>
      Design Your Own Wall
    </button>
  );
}
