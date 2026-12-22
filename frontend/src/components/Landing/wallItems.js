/**
 * Sample items hung on the landing-page wall. Purely decorative: they show new
 * visitors what a wall can hold (photos, polaroids, quotes, notes, art, stickers).
 *
 * The wall is a hand-arranged set of columns: 3 items each on wide screens and
 * 4 on smaller ones. Each column holds at most one big photo and one quote or
 * art piece, and those never sit side by side. The wall is ROW_HEIGHT tall per
 * row and scaled to fit the space above the furniture.
 * Image credits: public/wall/CREDITS.md.
 */

const photo = (name, ext = 'jpg') => `/wall/${name}.${ext}`;

/** Height of the wall for each row of items it holds. */
export const ROW_HEIGHT = 165;
export const COLUMN_WIDTH = 160;

/** Space kept on each side of a column's widest item, so wide photos don't crowd their neighbours. */
const COLUMN_PADDING = 20;

/**
 * A column is as wide as its widest item plus COLUMN_PADDING on each side, so
 * the space between neighbouring columns is the same all along the wall.
 */
function columnWidth(column) {
  const widest = Math.max(...column.map((item) => naturalSize(item).w * ITEM_SCALE));
  return Math.ceil(widest + COLUMN_PADDING * 2);
}

/** Items are drawn a little smaller than their natural size so the wall breathes. */
export const ITEM_SCALE = 0.8;

/** Every item on the wall, by name. Bigger photos are marked big. */
const I = {
  // Regular photos
  friendsSunset: { type: 'print', src: photo('friends-sunset'), w: 150, h: 120, tape: 1 },
  toddlerJoy: { type: 'polaroid', src: photo('toddler-joy'), w: 140, h: 130, caption: 'first steps', tape: 2 },
  weddingRings: { type: 'print', src: photo('wedding-rings'), w: 150, h: 120, pin: '#c9584f' },
  smileDenim: { type: 'frame', src: photo('smile-denim'), w: 130, h: 165, finish: 'white' },
  coupleSunset: { type: 'frame', src: photo('couple-sunset'), w: 150, h: 120, finish: 'white', sticker: { kind: 'heart', color: '#e4502a', corner: 'tr', tilt: 10 } },
  momKidsSofa: { type: 'print', src: photo('mom-kids-sofa'), w: 150, h: 120, tape: 2 },
  holdingHands: { type: 'print', src: photo('holding-hands'), w: 195, h: 120, tape: 6 },
  sleepingBaby: { type: 'frame', src: photo('sleeping-baby'), w: 130, h: 160, finish: 'white' },
  oldFriends: { type: 'polaroid', src: photo('old-friends'), w: 140, h: 108, caption: 'best buddies', tape: 4 },
  bigWin: { type: 'frame', src: photo('big-win'), w: 130, h: 160, finish: 'white' },
  graduation: { type: 'print', src: photo('graduation'), w: 150, h: 120, tape: 3, sticker: { kind: 'pill', text: 'we did it!', color: '#e0a43c', corner: 'bl', tilt: -8 } },
  coffeeLaugh: { type: 'print', src: photo('coffee-laugh'), w: 125, h: 125, pin: '#c9584f' },
  hatSmile: { type: 'frame', src: photo('hat-smile'), w: 126, h: 140, finish: 'white' },
  bikeRide: { type: 'polaroid', src: photo('bike-ride'), w: 170, h: 125, caption: 'sundays', tape: 1 },
  dadKids: { type: 'print', src: photo('dad-kids'), w: 140, h: 100, tape: 6 },
  studyBuddies: { type: 'polaroid', src: photo('study-buddies'), w: 140, h: 88, caption: 'study gang' },
  lazySunday: { type: 'print', src: photo('lazy-sunday'), w: 140, h: 100, pin: '#c9584f' },
  cityWander: { type: 'frame', src: photo('city-wander'), w: 155, h: 155, finish: 'white' },
  // Big photos
  hikingFriends: { type: 'print', src: photo('hiking-friends'), w: 270, h: 200, tape: 4, sticker: { kind: 'pill', text: 'good vibes', color: '#e0a43c', tilt: 6 } },
  familySea: { type: 'frame', src: photo('family-sea'), w: 260, h: 190, finish: 'white', sticker: { kind: 'pill', text: 'forever ♡', color: '#e46a8a', corner: 'tr', tilt: 6 } },
  friendsLaughing: { type: 'frame', src: photo('friends-laughing'), w: 260, h: 195, finish: 'white' },
  goodTimes: { type: 'frame', src: photo('good-times'), w: 260, h: 190, finish: 'white' },
  // Quote cards and notes
  collect: { type: 'quote', w: 140, h: 170, finish: 'white', lines: ['Collect', 'moments,'], emphasis: 'not things.', byline: 'Life note', size: 18 },
  enjoy: { type: 'note', w: 140, h: 150, bg: '#fbe0d7', size: 26, tape: 5, text: ['enjoy the', 'little things ♡'] },
  bestYet: { type: 'note', w: 140, h: 150, bg: '#f7eedb', size: 26, tape: 3, text: ['the best is', 'yet to come'] },
  // Quote art: posters hang as unframed prints, the hexagon is a cut-out plaque.
  posterEnjoy: { type: 'art', src: photo('poster-enjoy-every-moment'), w: 130, h: 173, tape: 2 },
  posterBeKind: { type: 'art', src: photo('poster-be-kind'), w: 130, h: 173, pin: '#3e8a7a' },
  hexGoodThings: { type: 'art', src: photo('hex-good-things', 'png'), w: 150, h: 130, cutout: true },
};

/** Smaller screens: 7 columns of 4. A big photo in every other column, a quote or art piece in six of them. */
const FOUR_ROWS = [
  [I.hikingFriends, I.weddingRings, I.posterEnjoy, I.momKidsSofa],
  [I.toddlerJoy, I.smileDenim, I.dadKids, I.collect],
  [I.hexGoodThings, I.coupleSunset, I.familySea, I.cityWander],
  [I.holdingHands, I.oldFriends, I.bestYet, I.bigWin],
  [I.friendsLaughing, I.posterBeKind, I.lazySunday, I.bikeRide],
  [I.friendsSunset, I.graduation, I.enjoy, I.coffeeLaugh],
  [I.studyBuddies, I.hatSmile, I.goodTimes, I.sleepingBaby],
];

/** Wide screens: 9 columns of 3. */
const THREE_ROWS = [
  [I.hikingFriends, I.weddingRings, I.enjoy],
  [I.collect, I.toddlerJoy, I.dadKids],
  [I.coupleSunset, I.familySea, I.posterEnjoy],
  [I.hexGoodThings, I.holdingHands, I.oldFriends],
  [I.friendsLaughing, I.bigWin, I.bestYet],
  [I.posterBeKind, I.graduation, I.bikeRide],
  [I.coffeeLaugh, I.goodTimes, I.cityWander],
  [I.sleepingBaby, I.studyBuddies, I.lazySunday],
  [I.smileDenim, I.friendsSunset, I.momKidsSofa],
];

/** Natural (unscaled) size of an item, matching how WallItem draws it. */
function naturalSize(item) {
  switch (item.type) {
    case 'polaroid':
      return { w: item.w, h: 9 + (item.h ?? item.w - 18) + 38 };
    case 'tickets':
      return { w: 136, h: 124 };
    case 'strip':
      return { w: item.w, h: 3 * item.w - 44 };
    default:
      return { w: item.w, h: item.h };
  }
}

// Fixed "random" offsets so the layout looks hand-hung but never changes.
const TOP_OFFSETS = [16, 38, 10, 30, 22, 12, 34, 18, 26, 14, 36, 20];
const BOTTOM_OFFSETS = [24, 12, 32, 14, 10, 28, 12, 22, 16, 30, 10, 24];
const MIN_GAP = 26;
const MAX_GAP = 48;
const SIDE_JITTER = [-4, 5, -2, 6, -6, 3, -3, 4, 1, -5];

/**
 * Stacks one column's items from its own top offset down to its own bottom
 * offset, spreading the spare height as gaps, so no row lines up across columns.
 */
function layoutColumn(column, x0, width, key, wallHeight) {
  const sizes = column.map((item) => naturalSize(item));
  const used = sizes.reduce((sum, s) => sum + s.h * ITEM_SCALE, 0);
  const bottom = BOTTOM_OFFSETS[key % BOTTOM_OFFSETS.length];
  // Keep the space between items within MIN_GAP–MAX_GAP. A crowded column
  // starts higher up; a sparse one splits its extra space above and below,
  // so no column leaves a bare patch of wall at one end.
  const spare = (top) => (wallHeight - top - bottom - used) / (column.length - 1);
  let top = TOP_OFFSETS[key % TOP_OFFSETS.length];
  if (spare(top) < MIN_GAP) top = Math.max(8, wallHeight - bottom - used - MIN_GAP * (column.length - 1));
  const gap = Math.min(MAX_GAP, Math.max(MIN_GAP, spare(top)));
  if (spare(top) > MAX_GAP) top += ((spare(top) - MAX_GAP) * (column.length - 1)) / 2;

  let y = top;
  return column.map((item, i) => {
    const w = sizes[i].w * ITEM_SCALE;
    const h = sizes[i].h * ITEM_SCALE;
    const placed = {
      ...item,
      id: `${key}-${i}`,
      // Centred in its column, nudged sideways a little, but never closer than
      // COLUMN_PADDING to the column's edges.
      x: x0 + Math.min(width - COLUMN_PADDING - w, Math.max(COLUMN_PADDING, (width - w) / 2 + SIDE_JITTER[(key * 5 + i) % SIDE_JITTER.length])),
      y: y + (item.dy ?? 0), // dy: a hand-picked nudge down for this one item
      rotate: 0, // hung straight
    };
    y += h + gap;
    return placed;
  });
}

/**
 * Builds one strip of the wall: 3 items per column for wide screens, 4 for
 * smaller ones. The landing page repeats this strip and slides it sideways
 * for an endless horizontal scroll.
 */
export function buildWall(rows) {
  const columns = rows === 3 ? THREE_ROWS : FOUR_ROWS;
  const height = rows * ROW_HEIGHT;
  const items = columns.flatMap((col, c) => {
    const x0 = columns.slice(0, c).reduce((sum, f) => sum + columnWidth(f), 0);
    return layoutColumn(col, x0, columnWidth(col), c, height);
  });
  return { ...packSideways(items), height };
}

/** The space kept between an item and its neighbour to the left. */
const SIDE_GAP = 40;
/** Items this close vertically still count as neighbours, so nothing squeezes in diagonally. */
const NEAR = 12;

/**
 * Slides every item left until it is SIDE_GAP from the nearest item beside it.
 * Columns hold items of different widths (a big photo above two regular ones,
 * say), so centring them in their column leaves wide, uneven gaps; packing each
 * item on its own keeps the space beside every photo the same. The strip ends
 * SIDE_GAP / 2 after its rightmost item, so copies of it join with the same gap.
 */
function packSideways(items) {
  const placed = [];
  for (const item of items) {
    const { w, h } = naturalSize(item);
    const top = item.y;
    const bottom = item.y + h * ITEM_SCALE;
    const left = placed
      .filter((p) => p.top < bottom + NEAR && p.bottom > top - NEAR)
      .reduce((max, p) => Math.max(max, p.left + p.width + SIDE_GAP), SIDE_GAP / 2);
    placed.push({ item, top, bottom, left, width: w * ITEM_SCALE });
  }
  const width = Math.max(...placed.map((p) => p.left + p.width)) + SIDE_GAP / 2;
  // Packing leaves some items with extra space on their right, where the next
  // item was held back by a taller neighbour. Spread that space evenly on both
  // sides instead, a few passes so neighbours settle together. The strip
  // repeats, so the items at each end count as neighbours of the other end.
  const near = (a, b) => a.top < b.bottom + NEAR && a.bottom > b.top - NEAR;
  const around = (p) =>
    placed.flatMap((o) => [-width, 0, width].map((shift) => ({ ...o, left: o.left + shift }))).filter((o) => near(o, p) && !(o.item === p.item && o.left === p.left));
  for (let pass = 0; pass < 4; pass++) {
    for (const p of placed) {
      const neighbours = around(p);
      const leftOf = neighbours.filter((o) => o.left < p.left);
      const rightOf = neighbours.filter((o) => o.left > p.left);
      if (!leftOf.length || !rightOf.length) continue;
      const min = Math.max(...leftOf.map((o) => o.left + o.width)) + SIDE_GAP;
      const max = Math.min(...rightOf.map((o) => o.left)) - SIDE_GAP - p.width;
      if (max > min) p.left = (min + max) / 2;
    }
  }
  return {
    width,
    items: placed.map((p) => ({ ...p.item, x: p.left })),
  };
}
