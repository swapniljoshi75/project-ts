import { useLayoutEffect, useRef, useState } from 'react';
import { IntroCard } from './IntroCard';
import { Room } from './Room';
import { WallItem } from './WallItem';
import { buildWall } from './wallItems';

/**
 * The wall in two layouts: 4 rows on wide screens, where the card sits in the
 * corner, and 6 rows on smaller screens, where the card is centered. The
 * breakpoint matches Tailwind's `lg`, which moves the card. On the wide wall
 * about every third column holds one quote card.
 */
const WIDE_SCREEN = 1024;
const WALLS = { wide: buildWall(4, { quoteEvery: 3 }), narrow: buildWall(6) };

/** How far the couch back rises above the bottom of the screen, in room-scene units (see Room.jsx). */
const COUCH_TOP = 433;

/**
 * Sizes the living room for the screen, fits the sample wall into the space
 * above the furniture, and works out how many copies of the wall strip are
 * needed to keep the screen covered while it scrolls.
 */
function useWallFit(ref) {
  const [fit, setFit] = useState({ wall: WALLS.wide, scale: 1, copies: 2, pad: 0, roomScale: 0.6 });
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const update = () => {
      const { clientWidth: w, clientHeight: h } = el;
      // Furniture grows with the screen, from phone size up to full desktop size.
      const roomScale = Math.min(0.6, h / 1500, Math.max(0.3, w / 2400));
      const pad = Math.round(Math.min(16, Math.max(8, h * 0.012)));
      // The wall hangs above the couch, with a little bare wall in between.
      const wallBottom = h - COUCH_TOP * roomScale - Math.max(16, h * 0.035);
      const wall = w >= WIDE_SCREEN ? WALLS.wide : WALLS.narrow;
      const scale = (wallBottom - pad) / wall.height;
      const copies = Math.ceil(w / scale / wall.width) + 1;
      setFit((prev) =>
        prev.wall === wall && prev.scale === scale && prev.copies === copies && prev.pad === pad && prev.roomScale === roomScale
          ? prev
          : { wall, scale, copies, pad, roomScale },
      );
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);
  return fit;
}


/** First-run landing: a slowly scrolling sample gallery wall that shows what yours could hold. */
export function Landing() {
  const mainRef = useRef(null);
  const { wall, scale, copies, pad, roomScale } = useWallFit(mainRef);

  // Smaller screens center the card a little above the middle, clear of the
  // furniture. Wide screens put the card on the right, centered above the
  // floor, and hang the wall only to the left of it.
  return (
    <main
      ref={mainRef}
      className="wall-warm relative flex min-h-0 flex-1 items-center justify-center overflow-hidden pb-[calc(300px*var(--room-scale))] lg:justify-end lg:pr-[4vw] lg:pb-[calc(120px*var(--room-scale))]"
      style={{ '--room-scale': roomScale }}
    >
      {/* Sample wall: photos of life moments, quotes, notes and stickers, scrolling sideways. Decorative only.
          On wide screens it stops short of the card and fades out at its right edge. */}
      <div aria-hidden className="wall-area pointer-events-none absolute inset-y-0 left-0 right-0 overflow-hidden">
        <div
          className="fade-in absolute top-0 left-0 origin-top-left select-none"
          style={{ height: wall.height, top: pad, transform: `scale(${scale})` }}
        >
          <div className="wall-scroll relative" style={{ '--strip': `${wall.width}px`, width: wall.width * copies, height: wall.height }}>
            {Array.from({ length: copies }, (_, copy) =>
              wall.items.map((item) => (
                <WallItem key={`${copy}:${item.id}`} item={{ ...item, x: item.x + copy * wall.width }} />
              )),
            )}
          </div>
        </div>
      </div>

      {/* Soft vignette so the room feels lit from the middle. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{ background: 'radial-gradient(120% 90% at 50% 30%, transparent 40%, rgba(30,18,8,.22) 100%)' }}
      />

      <Room scale={roomScale} />

      <IntroCard />
    </main>
  );
}
