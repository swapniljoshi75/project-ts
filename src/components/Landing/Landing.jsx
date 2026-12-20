import { WandSparkles } from 'lucide-react';
import { useLayoutEffect, useRef, useState } from 'react';
import { Logo } from '../Brand/Logo';
import { Room } from './Room';
import { WallItem } from './WallItem';
import { WALL } from './wallItems';

/**
 * Two layouts. Wide screens: the headline and button on the left of the wall,
 * over the sideboard, and a short band of the gallery wall on the right, over
 * the couch. Smaller screens: the headline and button on top, the band below
 * them across the whole width, the couch in the left corner and the sideboard
 * in the right one. The breakpoint matches Tailwind's `lg`.
 */
const WIDE_SCREEN = 1024;

/** How far the couch back rises above the bottom of the screen, in room-scene units (see Room.jsx). */
const COUCH_TOP = 433;
/** How far the sideboard's lamp rises above the bottom of the screen, in room-scene units. */
const LAMP_TOP = 405;
/** Half the couch's width, in room-scene units. */
const COUCH_HALF = 460;
/** Space kept clear for the header at the top of the screen, in pixels. */
const HEADER_SPACE = 84;
/** The band is at most this share of the screen height, so the wall stays short. */
const MAX_BAND_SHARE = 0.48;

/**
 * Sizes the living room for the screen, places the furniture, and fits the
 * scrolling band of the gallery wall into the bare wall above the couch,
 * clear of the headline.
 */
function useLayout(mainRef, textRef) {
  const [layout, setLayout] = useState(null);
  useLayoutEffect(() => {
    const main = mainRef.current;
    if (!main) return undefined;
    const update = () => {
      const { clientWidth: w, clientHeight: h } = main;
      const wide = w >= WIDE_SCREEN;
      // Furniture grows with the screen, from phone size up to full desktop size.
      const roomScale = Math.min(0.6, h / 1500, Math.max(0.3, w / 2400));
      // The wall hangs above the couch, with a little bare wall in between.
      const bandBottom = h - COUCH_TOP * roomScale - Math.max(18, h * 0.04);
      const text = textRef.current?.getBoundingClientRect();

      let couchX;
      let sideboardX;
      let band; // { left, right, top }
      if (wide) {
        const textRight = text ? text.right : w * 0.45;
        const margin = Math.max(24, w * 0.03);
        band = { left: textRight + margin, right: w - margin, top: HEADER_SPACE * 0.6 };
        // The couch is centered under the band, with the sideboard to its left.
        couchX = Math.min((band.left + band.right) / 2, w - COUCH_HALF * roomScale - margin);
        sideboardX = couchX - (COUCH_HALF + 40 + 420) * roomScale;
      } else {
        // Couch in the bottom-left corner, sideboard in the bottom-right one.
        couchX = 300 * roomScale;
        sideboardX = w - 16 - 420 * roomScale;
        band = { left: 0, right: w, top: (text ? text.bottom : h * 0.4) + Math.max(20, h * 0.03) };
      }
      const height = Math.max(0, Math.min(bandBottom - band.top, h * MAX_BAND_SHARE));
      const scale = height / WALL.height;
      const width = band.right - band.left;
      const next = {
        wide,
        roomScale,
        couchX,
        sideboardX,
        textBottom: h - LAMP_TOP * roomScale - 24,
        scale,
        bandLeft: band.left,
        bandTop: bandBottom - height,
        bandWidth: width,
        bandHeight: height,
        copies: scale > 0 ? Math.ceil(width / scale / WALL.width) + 1 : 1,
      };
      setLayout((prev) => (prev && Object.keys(next).every((k) => prev[k] === next[k]) ? prev : next));
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(main);
    return () => observer.disconnect();
  }, [mainRef, textRef]);
  return layout;
}

/** First-run landing: a cozy room with a short, scrolling sample gallery wall. */
export function Landing() {
  const mainRef = useRef(null);
  const textRef = useRef(null);
  const layout = useLayout(mainRef, textRef);

  return (
    <main ref={mainRef} className="wall-warm relative min-h-0 flex-1 overflow-hidden">
      <Room scale={layout?.roomScale ?? 0.6} couchX={layout?.couchX ?? 0} sideboardX={layout?.sideboardX} />

      {/* Soft vignette so the room feels lit from the middle. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{ background: 'radial-gradient(120% 90% at 50% 30%, transparent 45%, rgba(30,18,8,.18) 100%)' }}
      />

      <header className="absolute top-0 left-0 z-10 px-[max(20px,4vw)] pt-5 sm:pt-6">
        <Logo className="text-[34px] sm:text-[40px]" />
      </header>

      {/* Headline and button: on the left of the wall on wide screens, on top on smaller ones. */}
      <div
        className="absolute inset-x-0 top-[76px] z-10 flex justify-center px-5 sm:top-[92px] lg:top-[84px] lg:right-auto lg:items-center lg:justify-start lg:pr-0 lg:pl-[max(20px,4vw)]"
        style={layout?.wide ? { bottom: `calc(100% - ${layout.textBottom}px)` } : undefined}
      >
        <div ref={textRef} className="rise-in max-w-[560px] text-center lg:max-w-none lg:text-left">
          <h1 className="font-serif text-[30px] leading-[1.12] tracking-[-0.015em] text-ink sm:text-[40px] lg:text-[clamp(34px,3.3vw,60px)]">
            <span className="lg:whitespace-nowrap">Every moment deserves</span> <br className="hidden lg:block" />
            <em className="whitespace-nowrap text-[#e4502a]">a place</em> on your wall.
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed text-ink-soft sm:text-[16.5px] lg:mt-5 lg:text-[clamp(16px,1.25vw,20px)]">
            <span className="whitespace-nowrap">All your favorite moments,</span>{' '}
            <span className="whitespace-nowrap">together on one digital wall.</span>
          </p>
          <div className="mt-6 flex justify-center lg:mt-8 lg:justify-start">
            {/* Not wired up yet — the creation flow comes next. */}
            <button type="button" disabled aria-disabled="true" className="intro-cta flex h-[50px] cursor-default items-center gap-3 rounded-full pr-7 pl-2 text-[15px] font-semibold text-white sm:h-[54px]">
              <span className="grid size-[38px] place-items-center rounded-full bg-white/20 text-white ring-1 ring-white/25">
                <WandSparkles size={17} strokeWidth={2.2} />
              </span>
              Design Your Own Wall
            </button>
          </div>
        </div>
      </div>

      {/* Sample gallery wall: photos of life moments, notes and stickers, scrolling sideways. Decorative only. */}
      {layout && (
        <div
          aria-hidden
          className="wall-band fade-in pointer-events-none absolute overflow-hidden select-none"
          style={{ left: layout.bandLeft, top: layout.bandTop, width: layout.bandWidth, height: layout.bandHeight }}
        >
          <div className="origin-top-left" style={{ height: WALL.height, transform: `scale(${layout.scale})` }}>
            <div className="wall-scroll relative" style={{ '--strip': `${WALL.width}px`, width: WALL.width * layout.copies, height: WALL.height }}>
              {Array.from({ length: layout.copies }, (_, copy) =>
                WALL.items.map((item) => <WallItem key={`${copy}:${item.id}`} item={{ ...item, x: item.x + copy * WALL.width }} />),
              )}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
