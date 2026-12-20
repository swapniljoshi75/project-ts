import { useLayoutEffect, useRef, useState } from 'react';
import { Plus } from 'lucide-react';
import { WallItem } from './WallItem';
import { WALL_HEIGHT, WALL_ITEMS, WALL_WIDTH } from './wallItems';

/** Scale that makes the fixed-size sample wall cover its container. */
function useCoverScale(ref) {
  const [scale, setScale] = useState(1);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const update = () => setScale(Math.max(el.clientWidth / WALL_WIDTH, el.clientHeight / WALL_HEIGHT));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);
  return scale;
}

/** First-run landing: a sample gallery wall that shows what yours could hold. */
export function Landing() {
  const mainRef = useRef(null);
  const scale = useCoverScale(mainRef);

  return (
    <main ref={mainRef} className="wall-warm relative flex min-h-0 flex-1 items-center justify-center overflow-hidden">
      {/* Sample wall: photos, paintings, quotes and keepsakes. Decorative only. */}
      <div
        aria-hidden
        className="fade-in pointer-events-none absolute top-1/2 left-1/2 select-none"
        style={{ width: WALL_WIDTH, height: WALL_HEIGHT, transform: `translate(-50%, -50%) scale(${scale})` }}
      >
        {WALL_ITEMS.map((item) => (
          <WallItem key={item.id} item={item} />
        ))}
      </div>

      {/* Soft gallery lighting, and a gentle fade behind the welcome card. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(30% 34% at 50% 47%, rgba(246,243,238,.7) 60%, rgba(246,243,238,0) 100%), radial-gradient(120% 70% at 30% -10%, rgba(255,250,240,.45), transparent 60%), radial-gradient(140% 120% at 50% 45%, transparent 60%, rgba(30,18,8,.10) 100%)',
        }}
      />

      <section className="rise-in relative mx-4 w-full max-w-[500px] -rotate-1 bg-[#fffdf9] px-7 pt-10 pb-9 text-center text-ink shadow-float sm:px-11 sm:pt-11 sm:pb-10">
        <span className="wall-tape" style={{ '--tape': '#e9cf9a', width: 110, marginLeft: -55 }} />
        <p className="font-hand text-[24px] text-[#a0694a] sm:text-[26px]">a wall that’s all yours</p>
        <h1 className="mt-1.5 font-serif text-[29px] leading-[1.15] sm:text-[36px]">
          Every moment deserves a place on your wall.
        </h1>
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
