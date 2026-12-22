/**
 * Sample items hung on the landing-page wall. Purely decorative: they show new
 * visitors what a wall can hold (photos, polaroids, quotes, notes, stickers).
 *
 * Every screen shows the same 24 items: 6 columns of 4 on phones and tablets,
 * 8 columns of 3 on wide screens. On the 4-row wall every third column holds
 * one quote card and the column before it one bigger photo; the 3-row wall is
 * arranged by hand (WIDE_COLUMNS). The wall is ROW_HEIGHT tall per row and
 * scaled to fit the space above the furniture.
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
  { type: 'print', src: photo('wedding-rings'), w: 150, h: 120, pin: '#c9584f' },
  { type: 'frame', src: photo('smile-denim'), w: 130, h: 165, finish: 'white' },
  { type: 'frame', src: photo('couple-sunset'), w: 150, h: 120, finish: 'white', sticker: { kind: 'heart', color: '#e4502a', corner: 'tr', tilt: 10 } },
  { type: 'print', src: photo('mom-kids-sofa'), w: 150, h: 120, tape: 2 },
  { type: 'polaroid', src: photo('family-sunset'), w: 150, h: 112, caption: 'family ♡', tape: 6 },
  { type: 'frame', src: photo('little-photographer'), w: 130, h: 160, finish: 'white' },
  { type: 'print', src: photo('holding-hands'), w: 195, h: 120, tape: 6 },
  { type: 'polaroid', src: photo('kids-forest'), w: 130, caption: 'summer camp' },
  { type: 'frame', src: photo('sleeping-baby'), w: 130, h: 160, finish: 'white' },
  { type: 'polaroid', src: photo('old-friends'), w: 140, h: 108, caption: 'best buddies', tape: 4 },
  { type: 'frame', src: photo('big-win'), w: 130, h: 160, finish: 'white' },
  { type: 'print', src: photo('heart-hands'), w: 150, h: 115, tape: 2 },
  { type: 'polaroid', src: photo('little-champ'), w: 130, caption: 'little champ', tape: 5 },
  { type: 'print', src: photo('hiker-lake'), w: 140, h: 140, pin: '#e0a43c' },
  { type: 'print', src: photo('graduation'), w: 150, h: 120, tape: 3, sticker: { kind: 'pill', text: 'we did it!', color: '#e0a43c', corner: 'bl', tilt: -8 } },
  { type: 'polaroid', src: photo('art-day'), w: 130, caption: 'art day', tape: 6 },
  { type: 'frame', src: photo('baby-first-bite'), w: 130, h: 150, finish: 'white' },
  { type: 'print', src: photo('golden-hour'), w: 150, h: 110, tape: 1 },
  { type: 'print', src: photo('sunny-smile'), w: 140, h: 150, pin: '#c9584f' },
];

/** Bigger, landscape photos: one hangs in the column before each quote column. */
const BIG_PHOTOS = [
  { type: 'print', src: photo('hiking-friends'), w: 270, h: 200, tape: 4, sticker: { kind: 'pill', text: 'good vibes', color: '#e0a43c', tilt: 6 } },
  { type: 'frame', src: photo('family-sea'), w: 260, h: 190, finish: 'white', sticker: { kind: 'pill', text: 'forever ♡', color: '#e46a8a', corner: 'tr', tilt: 6 } },
];

/** Quote cards and handwritten notes: one in every third column of the 4-row wall. */
const QUOTES = [
  { type: 'quote', w: 140, h: 170, finish: 'white', lines: ['Collect', 'moments,'], emphasis: 'not things.', byline: 'Life note', size: 18 },
  { type: 'note', w: 140, h: 150, bg: '#fbe0d7', size: 26, tape: 5, text: ['enjoy the', 'little things ♡'] },
];

/** Natural (unscaled) size of an item, matching how WallItem draws it. */
function naturalSize(item) {
  switch (item.type) {
    case 'polaroid':
      return { w: item.w, h: 9 + (item.h ?? item.w - 18) + 38 };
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

const nameOf = (item) => item.src?.split('/').pop().replace('.jpg', '');
const BY_NAME = Object.fromEntries([...PHOTOS, ...BIG_PHOTOS].map((item) => [nameOf(item), item]));
const [COLLECT, ENJOY] = QUOTES;

/** The same 24 items for wide screens, as 8 columns of 3. */
const WIDE_COLUMNS = [
  ['hiking-friends', 'wedding-rings', 'smile-denim'],
  ['friends-sunset', COLLECT, 'mom-kids-sofa'],
  ['family-sunset', 'couple-sunset', 'little-photographer'],
  ['holding-hands', 'sleeping-baby', 'kids-forest'],
  ['old-friends', 'family-sea', 'big-win'],
  ['heart-hands', ENJOY, 'little-champ'],
  ['art-day', 'hiker-lake', 'graduation'],
  ['baby-first-bite', 'golden-hour', 'sunny-smile'],
].map((col) => col.map((item) => (typeof item === 'string' ? BY_NAME[item] : item)));

/**
 * Builds one strip of the wall with `rows` items in every column: the
 * hand-arranged WIDE_COLUMNS for 3 rows, otherwise columns filled in order
 * (every third column holds one quote card, the column before it one bigger
 * photo, the rest regular photos). The landing page repeats this strip and
 * slides it sideways for an endless horizontal scroll.
 */
export function buildWall(rows) {
  const fitted = rows === 3 ? WIDE_COLUMNS.map((col, key) => ({ col, key })) : fillColumns(rows);
  const height = rows * ROW_HEIGHT;
  const items = fitted.flatMap(({ col, key }, c) => {
    const x0 = fitted.slice(0, c).reduce((sum, f) => sum + columnWidth(f.col), 0);
    return layoutColumn(col, x0, columnWidth(col), key, height);
  });
  return { ...packSideways(items), height };
}

function fillColumns(rows) {
  const pools = { photo: [...PHOTOS], big: [...BIG_PHOTOS], quote: [...QUOTES] };
  const fitted = [];
  for (let c = 0; ; c++) {
    const kind = ['big', 'quote', 'photo'][c % 3];
    const special = kind === 'photo' ? 0 : 1;
    if (special && !pools[kind].length) break;
    const need = rows - special;
    if (pools.photo.length < need) break;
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
  return fitted;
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

/**
 * When each item first appears on the landing page, in ms. A few photos, at
 * random spots, are already on the wall from the start (no entry in the map);
 * the rest pop on one at a time in a random order (new each visit), all
 * within about two seconds. Shared by the web and the app.
 */
export function appearDelays(items, { start = 250, total = 1900, alreadyUp = 0.25, random = Math.random } = {}) {
  const ids = items.map((item) => item.id);
  for (let i = ids.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [ids[i], ids[j]] = [ids[j], ids[i]];
  }
  const popping = ids.slice(Math.round(ids.length * alreadyUp));
  const step = popping.length > 1 ? total / (popping.length - 1) : 0;
  return Object.fromEntries(popping.map((id, rank) => [id, Math.round(start + rank * step)]));
}

/**
 * Keeps the sample wall alive: every few seconds two photos fade out and come
 * back with their pictures swapped, so new photos keep appearing in random
 * spots. Calls onChange({ src: { id: src }, hidden: Set<id> }) on every step.
 * Plain JS (no React) so the web and the app share it. Returns a stop function.
 */
export function startWallShuffle(items, onChange, { every = 2200, fade = 550, delay = 0, random = Math.random } = {}) {
  const photos = items.filter((item) => item.src).map((item) => item.id);
  if (photos.length < 2) return () => {};
  const src = Object.fromEntries(items.filter((item) => item.src).map((item) => [item.id, item.src]));
  let hidden = new Set();
  const timers = new Set();
  const later = (fn, ms) => {
    const t = setTimeout(() => (timers.delete(t), fn()), ms);
    timers.add(t);
  };
  const emit = () => onChange({ src: { ...src }, hidden: new Set(hidden) });

  const step = () => {
    const a = photos[Math.floor(random() * photos.length)];
    let b = a;
    while (b === a) b = photos[Math.floor(random() * photos.length)];
    hidden = new Set([a, b]);
    emit();
    later(() => {
      [src[a], src[b]] = [src[b], src[a]];
      hidden = new Set();
      emit();
    }, fade + 150);
    later(step, every);
  };
  later(step, delay);
  return () => timers.forEach(clearTimeout);
}
