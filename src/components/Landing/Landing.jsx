import { useLayoutEffect, useRef, useState } from 'react';
import { IntroCard } from './IntroCard';
import { WallItem } from './WallItem';
import { WALL_HEIGHT, buildWall } from './wallItems';

/**
 * Fits the sample wall to the screen height, and works out how many copies of
 * the wall strip are needed to keep the screen covered while it scrolls.
 */
function useWallFit(ref, stripWidth) {
  const [fit, setFit] = useState({ scale: 1, copies: 2, pad: 0 });
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const update = () => {
      // A small, even margin above and below the wall.
      const pad = Math.round(Math.min(44, Math.max(18, el.clientHeight * 0.045)));
      const scale = (el.clientHeight - pad * 2) / WALL_HEIGHT;
      const copies = Math.ceil(el.clientWidth / scale / stripWidth) + 1;
      setFit((prev) => (prev.scale === scale && prev.copies === copies && prev.pad === pad ? prev : { scale, copies, pad }));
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
  const { scale, copies, pad } = useWallFit(mainRef, WALL.width);

  return (
    <main ref={mainRef} className="wall-warm relative flex min-h-0 flex-1 items-center justify-center overflow-hidden">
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

      {/* Dim the wall a little so the welcome card sits clearly on top. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(60% 60% at 50% 50%, rgba(28,20,14,.32), rgba(28,20,14,.18) 100%), radial-gradient(140% 120% at 50% 45%, transparent 60%, rgba(30,18,8,.16) 100%)',
        }}
      />

      <IntroCard />
    </main>
  );
}
