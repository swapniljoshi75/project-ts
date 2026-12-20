import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { IntroCard } from './IntroCard';
import { Room } from './Room';
import { WallItem } from './WallItem';
import { buildWall } from './wallItems';

/**
 * The wall in two layouts: 3 rows of large photos on wide screens, where the card sits in the
 * corner, and 5 rows on smaller screens, where the card is centered. The
 * breakpoint matches Tailwind's `lg`, which moves the card. On both walls
 * every third column holds one quote card and the column before it one bigger
 * photo. On the wide wall the columns in between hold smaller photos.
 */
const WIDE_SCREEN = 1024;
// The wide wall is one strip of 12 columns, using the first 16 regular photos.
const WALLS = { wide: buildWall(3, { columns: 12, small: true, photoLimit: 16 }), narrow: buildWall(5) };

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
/** Where the lamp's state (on = dark mode) is remembered, on this device only. */
const LAMP_KEY = 'touchstack:lamp-on';

/** Set once the lamp has been used, so the "pull the cord" demo stops showing. */
const LAMP_HINT_KEY = 'touchstack:lamp-hint-seen';

/** Whether the lamp is on (dark mode), remembered in localStorage. */
function useLamp() {
  const [hintSeen, setHintSeen] = useState(() => {
    try {
      return localStorage.getItem(LAMP_HINT_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [on, setOn] = useState(() => {
    try {
      return localStorage.getItem(LAMP_KEY) === '1';
    } catch {
      return false;
    }
  });
  useEffect(() => {
    // Dark mode covers the whole page, including the browser's own colours
    // around it (overscroll areas, the mobile address bar).
    document.documentElement.classList.toggle('lamp-dark', on);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', on ? '#121823' : '#ebe3d6');
    try {
      localStorage.setItem(LAMP_KEY, on ? '1' : '0');
    } catch {
      // Storage can be unavailable (private mode); the switch still works for this visit.
    }
  }, [on]);
  const toggle = () => {
    setOn((value) => !value);
    setHintSeen(true);
    try {
      localStorage.setItem(LAMP_HINT_KEY, '1');
    } catch {
      // Without storage the demo simply shows again on the next visit.
    }
  };
  return [on, toggle, !hintSeen];
}

export function Landing() {
  const mainRef = useRef(null);
  const [lampOn, toggleLamp, showLampHint] = useLamp();
  const { wall, scale, copies, pad, roomScale } = useWallFit(mainRef);

  // Smaller screens center the card a little above the middle, clear of the
  // furniture; wide screens tuck it into the bottom-right corner.
  return (
    <main
      ref={mainRef}
      className={`${lampOn ? 'lamp-dark' : ''} wall-warm relative flex min-h-0 flex-1 items-center justify-center overflow-hidden pb-[calc(300px*var(--room-scale))] lg:items-end lg:justify-end lg:pr-[4vw] lg:pb-10`}
      style={{ '--room-scale': roomScale }}
    >
      {/* Sample wall: photos of life moments, quotes, notes and stickers, scrolling sideways. Decorative only. */}
      <div
        aria-hidden
        className="fade-in pointer-events-none absolute top-0 left-0 origin-top-left select-none"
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

      {/* Soft vignette so the room feels lit from the middle. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{ background: 'radial-gradient(120% 90% at 50% 30%, transparent 40%, rgba(30,18,8,.22) 100%)' }}
      />

      <Room scale={roomScale} lampOn={lampOn} onToggleLamp={toggleLamp} showLampHint={showLampHint} />

      <IntroCard />
    </main>
  );
}
