/**
 * The sample gallery wall on the landing page: a small, hand-hung cluster of
 * personal things (photos, a ticket stack, notes, a kid's drawing).
 *
 * Positions are in wall units, hand-placed with even gaps like a real gallery
 * wall. `layoutCluster` measures the cluster and moves it to start at 0,0; the
 * landing page then scales it to fit the bare wall above the couch.
 * Image credits: public/wall/CREDITS.md.
 */

const photo = (name) => `/wall/${name}.jpg`;

/** Wide screens: a landscape cluster above the couch. */
const WIDE = [
  // Top row
  { type: 'print', x: 0, y: -170, w: 200, h: 146, src: photo('hiking-friends'), tape: 2 },
  { type: 'polaroid', x: 224, y: -196, w: 130, h: 110, src: photo('art-day'), caption: 'art day', tape: 1 },
  { type: 'print', x: 378, y: -164, w: 180, h: 130, src: photo('graduation'), pin: '#3e8a7a' },
  { type: 'print', x: 582, y: -186, w: 120, h: 150, src: photo('big-win'), tape: 5 },
  { type: 'polaroid', x: 726, y: -190, w: 150, h: 110, src: photo('kids-laughing'), caption: 'pure giggles', tape: 3 },

  // Left wing
  { type: 'note', x: 0, y: 92, w: 128, h: 128, bg: '#f7eedb', size: 25, tape: 3, text: ['the best is', 'yet to come'] },
  { type: 'polaroid', x: 152, y: 24, w: 196, h: 150, src: photo('family-sunset'), caption: 'family ♡', tape: 1 },
  { type: 'tickets', x: 0, y: 252 },
  { type: 'print', x: 168, y: 245, w: 180, h: 206, src: photo('toddler-joy'), tape: 2 },
  { type: 'drawing', x: 36, y: 412, w: 108, h: 96, tape: 5 },

  // Centre
  { type: 'print', x: 380, y: 0, w: 200, h: 136, src: photo('wedding-rings'), pin: '#c9584f' },
  { type: 'print', x: 380, y: 166, w: 200, h: 140, src: photo('family-beach'), tape: 4 },
  { type: 'polaroid', x: 400, y: 334, w: 160, h: 124, src: photo('little-champ'), caption: 'little champ', tape: 6 },

  // Right wing
  { type: 'print', x: 620, y: 40, w: 208, h: 156, src: photo('couple-sunset'), sticker: { kind: 'heart', color: '#e4502a', corner: 'tr', tilt: 10 } },
  { type: 'polaroid', x: 620, y: 232, w: 160, h: 132, src: photo('kids-forest'), caption: 'summer camp', tape: 6 },
  { type: 'print', x: 804, y: 232, w: 120, h: 150, src: photo('sleeping-baby'), pin: '#3e8a7a' },
  { type: 'note', x: 804, y: 406, w: 120, h: 104, bg: '#fbe0d7', size: 24, tape: 4, text: ['enjoy the', 'little things'] },
];

/** Smaller screens: a lower, wider cluster in three rows, so it fits under the headline and button. */
const NARROW = [
  { type: 'print', x: 0, y: 0, w: 150, h: 106, src: photo('hiking-friends'), tape: 2 },
  { type: 'polaroid', x: 174, y: 0, w: 100, h: 70, src: photo('art-day'), caption: 'art day', tape: 1 },
  { type: 'print', x: 298, y: 6, w: 130, h: 96, src: photo('wedding-rings'), pin: '#c9584f' },
  { type: 'drawing', x: 452, y: 10, w: 96, h: 86, tape: 5 },
  { type: 'print', x: 572, y: 0, w: 88, h: 110, src: photo('big-win'), tape: 3 },

  { type: 'polaroid', x: 0, y: 140, w: 150, h: 96, src: photo('family-sunset'), caption: 'family ♡', tape: 1 },
  { type: 'note', x: 174, y: 150, w: 110, h: 96, bg: '#fbe0d7', size: 21, tape: 4, text: ['enjoy the', 'little things'] },
  { type: 'print', x: 308, y: 146, w: 150, h: 104, src: photo('family-beach'), tape: 6 },
  { type: 'print', x: 482, y: 150, w: 120, h: 94, src: photo('couple-sunset'), sticker: { kind: 'heart', color: '#e4502a', corner: 'tr', tilt: 10, size: 32 } },

  { type: 'print', x: 12, y: 316, w: 96, h: 120, src: photo('toddler-joy'), tape: 2 },
  { type: 'polaroid', x: 132, y: 306, w: 120, h: 84, src: photo('little-champ'), caption: 'little champ', tape: 6 },
  { type: 'polaroid', x: 276, y: 306, w: 110, h: 80, src: photo('kids-forest'), caption: 'camp', tape: 5 },
  { type: 'print', x: 410, y: 316, w: 96, h: 110, src: photo('sleeping-baby'), pin: '#3e8a7a' },
  { type: 'note', x: 530, y: 310, w: 120, h: 104, bg: '#f7eedb', size: 20, tape: 3, text: ['the best is', 'yet to come'] },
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
