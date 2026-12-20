import { useLayoutEffect, useRef, useState } from 'react';
import { IntroCard } from './IntroCard';
import { Room } from './Room';
import { WallItem } from './WallItem';
import { WALL_HEIGHT, buildWall } from './wallItems';

/** How far the couch back rises above the bottom of the screen, in room-scene units (see Room.jsx). */
const COUCH_TOP = 433;

/**
 * Sizes the living room for the screen, fits the sample wall into the space
 * above the furniture, and works out how many copies of the wall strip are
 * needed to keep the screen covered while it scrolls.
 */
function useWallFit(ref, stripWidth) {
  const [fit, setFit] = useState({ scale: 1, copies: 2, pad: 0, roomScale: 0.6 });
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
      const scale = (wallBottom - pad) / WALL_HEIGHT;
      const copies = Math.ceil(w / scale / stripWidth) + 1;
      setFit((prev) =>
        prev.scale === scale && prev.copies === copies && prev.pad === pad && prev.roomScale === roomScale
          ? prev
          : { scale, copies, pad, roomScale },
      );
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, stripWidth]);
  return fit;
}

const WALL = buildWall();

/** First-run landing: a slowly scrolling sample gallery wall that shows what yours could hold. */
export function Landing() {
  const mainRef = useRef(null);
  const { scale, copies, pad, roomScale } = useWallFit(mainRef, WALL.width);

  return (
    <main ref={mainRef} className="wall-warm relative flex min-h-0 flex-1 items-center justify-center overflow-hidden lg:items-end lg:justify-end lg:pr-[4vw] lg:pb-10">
      {/* Sample wall: photos of life moments, quotes, notes and stickers, scrolling sideways. Decorative only. */}
      <div
        aria-hidden
        className="fade-in pointer-events-none absolute top-0 left-0 origin-top-left select-none"
        style={{ height: WALL_HEIGHT, top: pad, transform: `scale(${scale})` }}
      >
        <div className="wall-scroll relative" style={{ '--strip': `${WALL.width}px`, width: WALL.width * copies, height: WALL_HEIGHT }}>
          {Array.from({ length: copies }, (_, copy) =>
            WALL.items.map((item) => (
              <WallItem key={`${copy}:${item.id}`} item={{ ...item, x: item.x + copy * WALL.width }} />
            )),
          )}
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
