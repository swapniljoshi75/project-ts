/**
 * The sample gallery wall on the landing page: a short band of hand-hung,
 * personal things (photos, a ticket stack, notes, a kid's drawing) that
 * scrolls sideways above the couch.
 *
 * Positions are in wall units, hand-placed with even gaps like a real gallery
 * wall. `layoutStrip` measures the strip and moves it to start at 0,0; the
 * landing page then scales it to the height of the band.
 * Image credits: public/wall/CREDITS.md.
 */

const photo = (name) => `/wall/${name}.jpg`;

/**
 * One strip of the wall. The landing page repeats it side by side and scrolls
 * it sideways in an endless loop.
 */
const STRIP = [
  { type: 'note', x: 0, y: 92, w: 128, h: 128, bg: '#f7eedb', size: 25, tape: 3, text: ['the best is', 'yet to come'] },
  { type: 'polaroid', x: 152, y: 24, w: 196, h: 150, src: photo('family-sunset'), caption: 'family ♡', tape: 1 },
  { type: 'tickets', x: 0, y: 252 },
  { type: 'print', x: 168, y: 245, w: 180, h: 206, src: photo('toddler-joy'), tape: 2 },
  { type: 'drawing', x: 36, y: 412, w: 108, h: 96, tape: 5 },

  { type: 'print', x: 380, y: 0, w: 200, h: 136, src: photo('wedding-rings'), pin: '#c9584f' },
  { type: 'print', x: 380, y: 166, w: 200, h: 140, src: photo('family-beach'), tape: 4 },
  { type: 'polaroid', x: 400, y: 334, w: 160, h: 124, src: photo('little-champ'), caption: 'little champ', tape: 6 },

  { type: 'print', x: 612, y: 40, w: 208, h: 156, src: photo('couple-sunset'), sticker: { kind: 'heart', color: '#e4502a', corner: 'tr', tilt: 10 } },
  { type: 'polaroid', x: 612, y: 232, w: 160, h: 132, src: photo('kids-forest'), caption: 'summer camp', tape: 6 },
  { type: 'print', x: 796, y: 232, w: 120, h: 150, src: photo('sleeping-baby'), pin: '#3e8a7a' },
  { type: 'note', x: 796, y: 406, w: 120, h: 104, bg: '#fbe0d7', size: 24, tape: 4, text: ['enjoy the', 'little things'] },

  { type: 'print', x: 948, y: 16, w: 220, h: 160, src: photo('hiking-friends'), tape: 2, sticker: { kind: 'pill', text: 'good vibes', color: '#e0a43c', tilt: 6 } },
  { type: 'polaroid', x: 948, y: 210, w: 150, h: 118, src: photo('art-day'), caption: 'art day', tape: 1 },
  { type: 'print', x: 948, y: 400, w: 220, h: 128, src: photo('dinner-toast'), pin: '#c9584f' },
  { type: 'print', x: 1122, y: 210, w: 130, h: 160, src: photo('big-win'), tape: 5 },
  { type: 'polaroid', x: 1200, y: 20, w: 150, h: 118, src: photo('kids-laughing'), caption: 'pure giggles', tape: 3 },
  { type: 'print', x: 1276, y: 210, w: 120, h: 150, src: photo('graduation'), pin: '#3e8a7a' },
  { type: 'note', x: 1200, y: 400, w: 150, h: 112, bg: '#e9dcc4', size: 24, tape: 6, text: ['say yes to', 'new adventures'] },
];

/** Natural size of an item, matching how WallItem draws it. */
export function naturalSize(item) {
  switch (item.type) {
    case 'polaroid':
      return { w: item.w, h: 9 + (item.h ?? item.w - 18) + 38 };
    case 'tickets':
      return { w: 136, h: 124 };
    default:
      return { w: item.w, h: item.h };
  }
}

/** Space kept around the strip for tape, pins and stickers; it also sets the gap between copies of the strip. */
const MARGIN = 14;

function layoutStrip(items) {
  const boxes = items.map((item) => ({ item, ...naturalSize(item) }));
  const left = Math.min(...boxes.map((b) => b.item.x)) - MARGIN;
  const top = Math.min(...boxes.map((b) => b.item.y)) - MARGIN;
  const right = Math.max(...boxes.map((b) => b.item.x + b.w)) + MARGIN;
  const bottom = Math.max(...boxes.map((b) => b.item.y + b.h)) + MARGIN;
  return {
    width: right - left,
    height: bottom - top,
    items: items.map((item, i) => ({ ...item, id: i, x: item.x - left, y: item.y - top })),
  };
}

export const WALL = layoutStrip(STRIP);
