/**
 * The sample gallery wall on the landing page: a small, hand-hung cluster of
 * personal things (photos, a ticket stack, a note, a kid's drawing) around one
 * empty frame, the spot where the visitor's first moment goes.
 *
 * Positions are in wall units, hand-placed with even gaps like a real gallery
 * wall. `layoutCluster` measures the cluster and moves it to start at 0,0; the
 * landing page then scales it to fit the bare wall above the couch.
 * Image credits: public/wall/CREDITS.md.
 */

const photo = (name) => `/wall/${name}.jpg`;

/** The empty frame that the visitor's first moment will fill. Rendered by EmptyFrame, not WallItem. */
const cta = (x, y, w, h) => ({ type: 'cta', x, y, w, h });

/** Wide screens: a landscape cluster above the couch, the empty frame in the middle. */
const WIDE = [
  // Left wing
  { type: 'note', x: 0, y: 92, w: 128, h: 128, bg: '#f7eedb', size: 25, tape: 3, text: ['the best is', 'yet to come'] },
  { type: 'polaroid', x: 152, y: 24, w: 196, h: 150, src: photo('family-sunset'), caption: 'family ♡', tape: 1 },
  { type: 'tickets', x: 0, y: 252 },
  { type: 'print', x: 168, y: 245, w: 180, h: 206, src: photo('toddler-joy'), tape: 2 },
  { type: 'drawing', x: 36, y: 412, w: 108, h: 96, tape: 5 },

  // Centre: the empty frame, with a small print above it
  { type: 'print', x: 386, y: 0, w: 196, h: 136, src: photo('wedding-rings'), pin: '#c9584f' },
  cta(372, 172, 224, 290),

  // Right wing
  { type: 'print', x: 620, y: 40, w: 208, h: 156, src: photo('couple-sunset'), sticker: { kind: 'heart', color: '#e4502a', corner: 'tr', tilt: 10 } },
  { type: 'polaroid', x: 620, y: 232, w: 160, h: 132, src: photo('kids-forest'), caption: 'summer camp', tape: 6 },
  { type: 'print', x: 804, y: 232, w: 120, h: 150, src: photo('sleeping-baby'), pin: '#3e8a7a' },
  { type: 'note', x: 804, y: 406, w: 120, h: 104, bg: '#fbe0d7', size: 24, tape: 4, text: ['enjoy the', 'little things'] },
];

/** Smaller screens: a portrait cluster, the empty frame low down, near the thumb. */
const NARROW = [
  { type: 'polaroid', x: 0, y: 14, w: 168, h: 124, src: photo('family-sunset'), caption: 'family ♡', tape: 1 },
  { type: 'print', x: 192, y: 0, w: 132, h: 100, src: photo('wedding-rings'), pin: '#c9584f' },
  { type: 'note', x: 204, y: 124, w: 112, h: 96, bg: '#fbe0d7', size: 21, tape: 4, text: ['enjoy the', 'little things'] },
  { type: 'drawing', x: 348, y: 20, w: 96, h: 86, tape: 5 },
  { type: 'print', x: 340, y: 130, w: 104, h: 90, src: photo('couple-sunset'), sticker: { kind: 'heart', color: '#e4502a', corner: 'tr', tilt: 10, size: 34 } },

  { type: 'print', x: 0, y: 214, w: 100, h: 132, src: photo('toddler-joy'), tape: 2 },
  cta(124, 252, 196, 252),
  { type: 'polaroid', x: 344, y: 252, w: 100, h: 84, src: photo('kids-forest'), caption: 'camp', tape: 6 },
  { type: 'print', x: 8, y: 370, w: 92, h: 112, src: photo('sleeping-baby'), pin: '#3e8a7a' },
  { type: 'note', x: 344, y: 404, w: 100, h: 92, bg: '#f7eedb', size: 20, tape: 3, text: ['the best is', 'yet to come'] },
];

/** Natural size of an item, matching how WallItem and EmptyFrame draw it. */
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

/** Space kept around the cluster for tape, pins and stickers that stick out past an item's edge. */
const MARGIN = 20;

function layoutCluster(items) {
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

export const WALLS = { wide: layoutCluster(WIDE), narrow: layoutCluster(NARROW) };
