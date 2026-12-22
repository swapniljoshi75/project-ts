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
          <GoogleButton />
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

/** "Continue with Google", in Google's own button style. Not wired up on the web yet (sign-in lives in the mobile app). */
export function GoogleButton() {
  return (
    <button
      type="button"
      disabled
      aria-disabled="true"
      className="flex h-[54px] cursor-default items-center gap-3 rounded-full border border-[#dadce0] bg-white px-6 text-[16px] font-semibold text-[#1f1f1f] shadow-[0_4px_10px_rgba(40,25,10,0.08)]"
    >
      <svg aria-hidden width="20" height="20" viewBox="0 0 48 48">
        <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
        <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
        <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
        <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
      </svg>
      Continue with Google
    </button>
  );
}
