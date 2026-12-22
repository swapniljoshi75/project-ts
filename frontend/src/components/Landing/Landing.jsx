import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { GoogleButton, IntroCard, WallHeading } from './IntroCard';
import { Logo } from '../Brand/Logo';
import { Room } from './Room';
import { WallItem } from './WallItem';
import { layoutRoom } from './roomLayout';
import { startAddDemo } from './wallItems';

/**
 * Sizes the living room for the screen, fits the sample wall into the space
 * above the furniture, and works out how many copies of the wall strip are
 * needed to keep the screen covered while it scrolls.
 */
function useWallFit(ref) {
  const [fit, setFit] = useState(() => layoutRoom(1440, 900));
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const update = () => {
      const next = layoutRoom(el.clientWidth, el.clientHeight);
      setFit((prev) => (Object.keys(next).every((key) => prev[key] === next[key]) ? prev : next));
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

/** Whether the lamp is on (dark mode), remembered in localStorage. */
function useLamp() {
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
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', on ? '#1f1f21' : '#ffffff');
    try {
      localStorage.setItem(LAMP_KEY, on ? '1' : '0');
    } catch {
      // Storage can be unavailable (private mode); the switch still works for this visit.
    }
  }, [on]);
  return [on, () => setOn((value) => !value)];
}

/**
 * The "tap + to add a photo" demo: every few seconds a photo that is well
 * inside the screen becomes an empty slot, gets tapped, and rises back in.
 */
function useAddDemo(mainRef, wall) {
  const [demo, setDemo] = useState(null);
  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;
    const pick = () => {
      const main = mainRef.current;
      if (!main) return null;
      const box = main.getBoundingClientRect();
      const inView = [...main.querySelectorAll('[data-wall-key][data-photo]')].filter((el) => {
        const r = el.getBoundingClientRect();
        return r.left > box.left + box.width * 0.12 && r.right < box.left + box.width * 0.78 && r.top > box.top && r.bottom < box.bottom;
      });
      return inView.length ? inView[Math.floor(Math.random() * inView.length)].dataset.wallKey : null;
    };
    return startAddDemo(pick, setDemo);
  }, [mainRef, wall]);
  return demo;
}

export function Landing() {
  const mainRef = useRef(null);
  const [lampOn, toggleLamp] = useLamp();
  const fit = useWallFit(mainRef);
  const { wall, scale, copies, pad, roomScale, floorLift, cardBottom } = fit;
  const demo = useAddDemo(mainRef, wall);

  // Wide screens tuck the welcome card into the bottom-right corner. Smaller
  // screens stack it instead: logo on top, then the photos, then the heading
  // and the button (the same layout as the mobile app).
  return (
    <main
      ref={mainRef}
      className={`${lampOn ? 'lamp-dark' : ''} wall-warm relative flex min-h-0 flex-1 items-center justify-center overflow-hidden pb-[var(--card-bottom)] lg:items-end lg:justify-end lg:pr-[4vw] lg:pb-10`}
      style={{ '--room-scale': roomScale, '--floor-lift': `${floorLift}px`, '--card-bottom': `${cardBottom}px`, '--couch-cut': fit.couchCut }}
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
              <WallItem
                key={`${copy}:${item.id}`}
                demoKey={`${copy}:${item.id}`}
                demo={demo?.key === `${copy}:${item.id}` ? demo.phase : undefined}
                item={{ ...item, x: item.x + copy * wall.width }}
              />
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

      <Room scale={roomScale} lampOn={lampOn} onToggleLamp={toggleLamp} />

      {fit.stacked ? (
        <>
          <div className="rise-in absolute inset-x-0" style={{ top: fit.logoTop }}>
            <Logo />
          </div>
          <div className="absolute inset-x-6 flex flex-col items-center justify-center gap-5 sm:gap-7" style={{ top: fit.headingTop, height: fit.headingHeight }}>
            <WallHeading />
            <GoogleButton />
          </div>
        </>
      ) : (
        <IntroCard />
      )}
    </main>
  );
}
