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

/** Clear space kept around the welcome text, and how soft its edge is, in px. */
const TEXT_CLEARANCE = 10;
const TEXT_FADE = 28;

/**
 * Builds a mask for the wall that hides the photos inside one soft-edged circle
 * around the welcome text, logo and button, so photos scrolling past fade out
 * around it and back in again.
 */
function useTextMask(mainRef, textRef) {
  const [mask, setMask] = useState('none');
  useLayoutEffect(() => {
    const main = mainRef.current;
    const text = textRef.current;
    if (!main || !text) return undefined;
    const update = () => {
      const box = main.getBoundingClientRect();
      const rects = [];
      // Each rendered line of text...
      const walker = document.createTreeWalker(text, NodeFilter.SHOW_TEXT);
      const range = document.createRange();
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        if (!node.textContent.trim()) continue;
        range.selectNodeContents(node);
        rects.push(...range.getClientRects());
      }
      // ...plus the logo swash and the button.
      text.querySelectorAll('svg, button').forEach((el) => rects.push(el.getBoundingClientRect()));

      // One soft-edged circle that just covers all of it.
      const live = rects.filter((r) => r.width && r.height);
      if (!live.length) return;
      const left = Math.min(...live.map((r) => r.left)) - box.left;
      const right = Math.max(...live.map((r) => r.right)) - box.left;
      const top = Math.min(...live.map((r) => r.top)) - box.top;
      const bottom = Math.max(...live.map((r) => r.bottom)) - box.top;
      const cx = (left + right) / 2;
      const cy = (top + bottom) / 2;
      const radius = Math.max(right - left, bottom - top) / 2 + TEXT_CLEARANCE + TEXT_FADE;
      const holes = `<circle cx="${cx}" cy="${cy}" r="${radius}"/>`;
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${box.width}" height="${box.height}"><filter id="f"><feGaussianBlur stdDeviation="${TEXT_FADE / 2}"/></filter><rect width="100%" height="100%" fill="#fff"/><g fill="#000" filter="url(#f)">${holes}</g></svg>`;
      setMask(`url("data:image/svg+xml,${encodeURIComponent(svg)}")`);
    };
    update();
    // Text moves when the screen resizes, once the web fonts arrive...
    const observer = new ResizeObserver(update);
    observer.observe(main);
    observer.observe(text);
    document.fonts?.ready.then(update);
    // ...and after its rise-in animation settles.
    text.addEventListener('animationend', update);
    return () => {
      observer.disconnect();
      text.removeEventListener('animationend', update);
    };
  }, [mainRef, textRef]);
  return mask;
}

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
  const textRef = useRef(null);
  const { wall, scale, copies, pad, roomScale } = useWallFit(mainRef);
  const textMask = useTextMask(mainRef, textRef);

  // The welcome text sits straight on the wall, centered a little above the
  // middle so it stays clear of the furniture. Photos fade out around it.
  return (
    <main
      ref={mainRef}
      className="wall-warm relative flex min-h-0 flex-1 items-center justify-center overflow-hidden pb-[calc(300px*var(--room-scale))] lg:pb-[calc(380px*var(--room-scale))]"
      style={{ '--room-scale': roomScale }}
    >
      {/* Sample wall: photos of life moments, quotes, notes and stickers, scrolling sideways. Decorative only.
          The photos fade out in a circle around the welcome text. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 overflow-hidden"
        style={{
          maskImage: textMask,
          WebkitMaskImage: textMask,
          maskSize: '100% 100%',
          WebkitMaskSize: '100% 100%',
          // The mask is white with black holes, so it is read by brightness.
          maskMode: 'luminance',
          WebkitMaskSourceType: 'luminance',
        }}
      >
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

      <IntroCard ref={textRef} />
    </main>
  );
}
