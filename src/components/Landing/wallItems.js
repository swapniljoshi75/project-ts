/**
 * Sample items hung on the landing-page wall. Purely decorative: they show new
 * visitors what a wall can hold (photos, polaroids, quotes, notes, stickers).
 *
 * Items are laid out as a staggered masonry of columns with a set number of
 * items each (3 on wide screens, 5 on smaller ones). Every third column holds
 * one quote card, and the column before it holds one bigger photo. The wall is
 * ROW_HEIGHT tall per row and scaled to fit the space above the furniture.
 * Image credits: public/wall/CREDITS.md.
 */

const photo = (name) => `/wall/${name}.jpg`;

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

/**
 * Regular photos, in the order they are hung. Polaroids and stickers are mixed
 * in so they land in different spots across the wall.
 */
const PHOTOS = [
  { type: 'print', src: photo('friends-sunset'), w: 150, h: 120, tape: 1 },
  { type: 'polaroid', src: photo('toddler-joy'), w: 140, h: 130, caption: 'first steps', tape: 2 },
  { type: 'print', src: photo('wedding-rings'), w: 150, h: 120, pin: '#c9584f' },
  { type: 'frame', src: photo('smile-denim'), w: 130, h: 165, finish: 'white' },
  { type: 'frame', src: photo('couple-sunset'), w: 150, h: 120, finish: 'white', sticker: { kind: 'heart', color: '#e4502a', corner: 'tr', tilt: 10 } },
  { type: 'print', src: photo('mom-kids-sofa'), w: 150, h: 120, tape: 2 },
  { type: 'polaroid', src: photo('family-sunset'), w: 150, h: 112, caption: 'family ♡', tape: 6 },
  { type: 'frame', src: photo('little-photographer'), w: 130, h: 160, finish: 'white' },
  { type: 'print', src: photo('family-beach'), w: 140, h: 140, pin: '#3e8a7a' },
  { type: 'print', src: photo('holding-hands'), w: 195, h: 120, tape: 6 },
  { type: 'polaroid', src: photo('kids-forest'), w: 130, caption: 'summer camp', tape: 1 },
  { type: 'frame', src: photo('sleeping-baby'), w: 130, h: 160, finish: 'white' },
  { type: 'print', src: photo('campfire'), w: 150, h: 115, pin: '#3e8a7a', sticker: { kind: 'pill', text: 'cozy nights', color: '#4f8a83', tilt: -6 } },
  { type: 'print', src: photo('wedding-day'), w: 150, h: 120, pin: '#c9584f' },
  { type: 'polaroid', src: photo('old-friends'), w: 140, h: 108, caption: 'best buddies', tape: 4 },
  { type: 'frame', src: photo('big-win'), w: 130, h: 160, finish: 'white' },
  { type: 'print', src: photo('heart-hands'), w: 150, h: 115, tape: 2 },
  { type: 'polaroid', src: photo('little-champ'), w: 130, caption: 'little champ', tape: 5 },
  { type: 'print', src: photo('hiker-lake'), w: 140, h: 140, pin: '#e0a43c' },
  { type: 'frame', src: photo('group-hug'), w: 150, h: 120, finish: 'white' },
  { type: 'print', src: photo('graduation'), w: 150, h: 120, tape: 3, sticker: { kind: 'pill', text: 'we did it!', color: '#e0a43c', corner: 'bl', tilt: -8 } },
  { type: 'polaroid', src: photo('art-day'), w: 130, caption: 'art day', tape: 6 },
  { type: 'frame', src: photo('baby-first-bite'), w: 130, h: 150, finish: 'white' },
  { type: 'print', src: photo('golden-hour'), w: 150, h: 110, tape: 1 },
  { type: 'print', src: photo('sunny-smile'), w: 140, h: 150, pin: '#c9584f' },
  { type: 'polaroid', src: photo('patio-dinner'), w: 150, h: 112, caption: 'dinner nights', tape: 4 },
  { type: 'frame', src: photo('pure-joy'), w: 150, h: 120, finish: 'white' },
];

/** Bigger, landscape photos: one hangs in the column before each quote column. */
const BIG_PHOTOS = [
  { type: 'print', src: photo('hiking-friends'), w: 270, h: 200, tape: 4, sticker: { kind: 'pill', text: 'good vibes', color: '#e0a43c', tilt: 6 } },
  { type: 'frame', src: photo('family-sea'), w: 260, h: 190, finish: 'white', sticker: { kind: 'pill', text: 'forever ♡', color: '#e46a8a', corner: 'tr', tilt: 6 } },
  { type: 'frame', src: photo('friends-laughing'), w: 260, h: 195, finish: 'white' },
  { type: 'print', src: photo('dinner-toast'), w: 260, h: 185, tape: 5, sticker: { kind: 'heart', color: '#e4502a', corner: 'tr', tilt: -8 } },
  { type: 'frame', src: photo('good-times'), w: 260, h: 190, finish: 'white' },
];

/**
 * Smaller photos for the columns that hold one extra item on wide screens
 * (see buildWall's `small`).
 */
const SMALL_PHOTOS = [
  { type: 'print', src: photo('friends-jump'), w: 140, h: 100, tape: 2 },
  { type: 'frame', src: photo('portrait-pink'), w: 126, h: 140, finish: 'white' },
  { type: 'print', src: photo('coffee-laugh'), w: 125, h: 125, pin: '#c9584f', dy: 30 },
  { type: 'print', src: photo('mother-son-beach'), w: 140, h: 100, tape: 4 },

  { type: 'frame', src: photo('hat-smile'), w: 126, h: 140, finish: 'white' },
  { type: 'print', src: photo('baby-toys'), w: 140, h: 110, pin: '#3e8a7a', sticker: { kind: 'heart', color: '#e46a8a', corner: 'tr', tilt: 12, size: 36 } },
  { type: 'polaroid', src: photo('bike-ride'), w: 140, h: 88, caption: 'sundays', tape: 1 },
  { type: 'print', src: photo('dad-kids'), w: 140, h: 100, tape: 6 },

  { type: 'frame', src: photo('together'), w: 120, h: 125, finish: 'white' },
  { type: 'polaroid', src: photo('study-buddies'), w: 140, h: 88, caption: 'study gang', tape: 2 },
  { type: 'print', src: photo('lazy-sunday'), w: 140, h: 100, pin: '#c9584f' },
  { type: 'frame', src: photo('city-wander'), w: 120, h: 120, finish: 'white' },
];

/** Quote cards and handwritten notes: one in every third column. */
const QUOTES = [
  { type: 'quote', w: 140, h: 170, finish: 'white', lines: ['Collect', 'moments,'], emphasis: 'not things.', byline: 'Life note', size: 18 },
  { type: 'note', w: 140, h: 150, bg: '#fbe0d7', size: 26, tape: 5, text: ['enjoy the', 'little things ♡'] },
  { type: 'quote', w: 140, h: 175, finish: 'white', lines: ['Home is', 'wherever I’m', 'with you.'], size: 20, wash: true },
  { type: 'note', w: 140, h: 150, bg: '#f7eedb', size: 26, tape: 3, text: ['the best is', 'yet to come'] },
  { type: 'quote', w: 140, h: 170, finish: 'white', lines: ['Life is a', 'beautiful'], emphasis: 'journey.', size: 19 },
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

/** Which row the quote card and the big photo sit in, cycled so they don't line up across columns. */
const QUOTE_ROWS = [1, 2, 0, 3, 4];
const BIG_ROWS = [0, 2, 1, 4, 3];

/**
 * Builds one strip of the wall with `rows` items in every column, side by
 * side. Every third column holds one quote card, the column before it holds
 * one bigger photo, and the rest are regular photos. It uses as many columns as
 * the photos can fill completely, or `columns` columns. With `small`, the
 * regular columns between them hold the smaller photos instead, shared
 * evenly. `photoLimit` keeps the wall to the first that-many regular photos. The landing page
 * repeats this strip and slides it sideways for an endless horizontal scroll.
 */
export function buildWall(rows, { columns = Infinity, small = false, photoLimit = PHOTOS.length } = {}) {
  const pools = { photo: PHOTOS.slice(0, photoLimit), big: [...BIG_PHOTOS], quote: [...QUOTES], small: [...SMALL_PHOTOS] };
  const smallColumns = Math.floor(columns / 3);
  const fitted = [];
  for (let c = 0; c < columns; c++) {
    const kind = ['big', 'quote', 'photo'][c % 3];
    if (kind === 'photo' && small) {
      // Share the small photos evenly between the remaining small columns.
      const left = smallColumns - fitted.filter((f) => f.small).length;
      const take = Math.ceil(pools.small.length / Math.max(1, left));
      if (!take) break;
      fitted.push({ col: pools.small.splice(0, take).map((item) => ({ ...item, small: true })), key: c, small: true });
      continue;
    }
    const special = kind === 'photo' ? 0 : 1;
    if (special && !pools[kind].length) break;
    // With a column limit, a column takes whatever regular photos are left
    // rather than stopping the wall short.
    const need = rows - special;
    if (pools.photo.length < need && columns === Infinity) break;
    if (!pools.photo.length && !special) break;
    const col = pools.photo.splice(0, need);
    if (special) {
      const at = (kind === 'big' ? BIG_ROWS : QUOTE_ROWS)[Math.floor(c / 3) % 5] % (col.length + 1);
      col.splice(at, 0, pools[kind].shift());
    }
    fitted.push({ col, key: c });
  }
  // End on a regular column so the strip's last column never sits next to its
  // first (big) column with no regular column between them when it repeats.
  while (fitted.length > 1 && fitted.length % 3 !== 0) fitted.pop();

  const height = rows * ROW_HEIGHT;
  const items = fitted.flatMap(({ col, key }, c) => {
    const x0 = fitted.slice(0, c).reduce((sum, f) => sum + columnWidth(f.col), 0);
    return layoutColumn(col, x0, columnWidth(col), key, height);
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
