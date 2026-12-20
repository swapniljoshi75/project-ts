import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { IntroCard } from './IntroCard';
import { WallItem } from './WallItem';
import { COLUMN_WIDTH, MAX_COLUMNS, MIN_COLUMNS, WALL_HEIGHT, buildWall } from './wallItems';

/**
 * Fits the sample wall to the screen height, and picks how many columns it
 * needs to fill the screen width.
 */
function useWallFit(ref) {
  const [fit, setFit] = useState({ scale: 1, columns: MIN_COLUMNS });
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const update = () => {
      const scale = el.clientHeight / WALL_HEIGHT;
      const needed = Math.ceil(el.clientWidth / scale / COLUMN_WIDTH);
      const columns = Math.min(MAX_COLUMNS, Math.max(MIN_COLUMNS, needed));
      setFit((prev) => (prev.scale === scale && prev.columns === columns ? prev : { scale, columns }));
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);
  return fit;
}

/** First-run landing: a slowly drifting sample gallery wall that shows what yours could hold. */
export function Landing() {
  const mainRef = useRef(null);
  const { scale, columns } = useWallFit(mainRef);
  const wall = useMemo(() => buildWall(columns), [columns]);

  return (
    <main ref={mainRef} className="wall-warm relative flex min-h-0 flex-1 items-center justify-center overflow-hidden">
      {/* Sample wall: photos, paintings, quotes and keepsakes. Decorative only. */}
      <div
        aria-hidden
        className="fade-in pointer-events-none absolute top-1/2 left-1/2 select-none"
        style={{ width: wall.width, height: WALL_HEIGHT, transform: `translate(-50%, -50%) scale(${scale})` }}
      >
        {wall.columns.map((column) => (
          <div
            key={column.key}
            className="wall-drift absolute inset-0"
            style={{
              animationDuration: `${column.seconds}s`,
              animationDirection: column.reverse ? 'reverse' : 'normal',
            }}
          >
            {/* Three stacked copies so the loop never shows an empty edge. */}
            {[-1, 0, 1].map((copy) =>
              column.items.map((item) => (
                <WallItem key={`${copy}:${item.id}`} item={{ ...item, y: item.y + copy * WALL_HEIGHT }} />
              )),
            )}
          </div>
        ))}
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
