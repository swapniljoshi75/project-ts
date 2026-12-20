import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Plus } from 'lucide-react';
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

/** First-run landing: a sample gallery wall that shows what yours could hold. */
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
        {wall.items.map((item) => (
          <WallItem key={item.id} item={item} />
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

      <section className="rise-in relative mx-4 w-full max-w-[500px] -rotate-1 bg-[#fffdf9] px-7 pt-10 pb-9 text-center text-ink shadow-[0_2px_6px_rgba(20,12,6,.12),0_40px_80px_-24px_rgba(20,12,6,.65)] sm:px-11 sm:pt-11 sm:pb-10">
        <span className="wall-tape" style={{ '--tape': '#e9cf9a', width: 110, marginLeft: -55 }} />
        <p className="font-hand text-[24px] text-[#a0694a] sm:text-[26px]">a wall that’s all yours</p>
        <h1 className="font-script mt-1 text-[64px] leading-[1.1] text-black sm:text-[76px]">touchstack</h1>
        <p className="font-serif text-[21px] leading-snug sm:text-[24px]">Every moment deserves a place.</p>
        <p className="mt-3.5 text-[15px] text-ink-soft">
          Photos, quotes, art, tickets and polaroids, taped up just the way you like.
        </p>
        <div className="mt-7 flex justify-center">
          {/* Not wired up yet — the creation flow comes next. */}
          <button
            type="button"
            disabled
            aria-disabled="true"
            className="flex h-12 cursor-default items-center gap-2 rounded-full bg-ink px-6 text-[15px] font-medium text-paper shadow-soft"
          >
            <Plus size={18} /> Add Your First Moment
          </button>
        </div>
      </section>
    </main>
  );
}
