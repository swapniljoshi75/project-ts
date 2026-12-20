/**
 * Sample items hung on the landing-page wall. Purely decorative: they show new
 * visitors what a wall can hold (photos, polaroids, quotes, notes, stickers, tickets).
 *
 * Items are laid out as a staggered masonry, one column per 180px, with a set
 * number of items per column (4 on wide screens, 6 on smaller ones). The wall
 * is 180px tall per row and scaled to fit the space above the room's furniture.
 * Image credits: public/wall/CREDITS.md.
 */

const photo = (name) => `/wall/${name}.jpg`;

/** Height of the wall for each row of items it holds. */
export const ROW_HEIGHT = 168;
export const COLUMN_WIDTH = 152;

/** Space kept on each side of a column's widest item, so wide photos don't crowd their neighbours. */
const COLUMN_PADDING = 14;

/** A column is COLUMN_WIDTH wide, or wider when one of its items needs the room. */
function columnWidth(column) {
  const widest = Math.max(...column.map((item) => naturalSize(item).w * ITEM_SCALE));
  return Math.max(COLUMN_WIDTH, Math.ceil(widest + COLUMN_PADDING * 2));
}

/** Items are drawn a little smaller than their natural size so the wall breathes. */
export const ITEM_SCALE = 0.8 * (ROW_HEIGHT / 180);

/** The core wall, always shown. */
const BASE_COLUMNS = [
  [
    { type: 'polaroid', src: photo('friends-sunset'), w: 150, h: 132, caption: 'best summer', tape: 1 },
    { type: 'frame', src: photo('friends-jump'), w: 150, h: 130, finish: 'white' },
    { type: 'print', src: photo('toddler-joy'), w: 140, h: 180, tape: 2 },
    { type: 'frame', src: photo('smile-denim'), w: 140, h: 180, finish: 'white' },
    { type: 'print', src: photo('hiking-friends'), w: 250, h: 200, tape: 4, sticker: { kind: 'pill', text: 'good vibes', color: '#e0a43c', tilt: 6 } },
  ],
  [
    { type: 'quote', w: 140, h: 170, finish: 'white', lines: ['Collect', 'moments,'], emphasis: 'not things.', byline: 'Life note', size: 18 },
    { type: 'print', src: photo('wedding-rings'), w: 150, h: 120, pin: '#c9584f' },
    { type: 'note', w: 140, h: 160, bg: '#e9dcc4', size: 24, tape: 4, text: ['“Not all those', 'who wander', 'are lost.”'] },
    { type: 'polaroid', src: photo('family-sunset'), w: 150, h: 120, caption: 'family ♡', tape: 6 },
    { type: 'note', w: 140, h: 140, bg: '#fbe0d7', size: 27, tape: 5, text: ['enjoy the', 'little things ♡'] },
  ],
  [
    { type: 'print', src: photo('concert'), w: 150, h: 130, tape: 3 },
    { type: 'frame', src: photo('little-photographer'), w: 140, h: 170, finish: 'white' },
    { type: 'print', src: photo('mom-kids-sofa'), w: 150, h: 120, tape: 2 },
    { type: 'frame', src: photo('friends-laughing'), w: 210, h: 165, finish: 'white' },
    { type: 'frame', src: photo('couple-sunset'), w: 150, h: 125, finish: 'white', sticker: { kind: 'heart', color: '#e4502a', corner: 'tr', tilt: 10 } },
  ],
  [
    { type: 'print', src: photo('family-beach'), w: 140, h: 150, pin: '#3e8a7a' },
    { type: 'print', src: photo('friends-together'), w: 150, h: 120, pin: '#3e8a7a' },
    { type: 'print', src: photo('lazy-sunday'), w: 200, h: 200, tape: 5 },
    { type: 'polaroid', src: photo('kids-forest'), w: 130, caption: 'summer camp', tape: 1 },
    { type: 'print', src: photo('holding-hands'), w: 150, h: 120, tape: 6 },
  ],
  [
    { type: 'print', src: photo('dinner-toast'), w: 150, h: 120, tape: 6 },
    { type: 'frame', src: photo('sleeping-baby'), w: 130, h: 170, finish: 'white' },
    { type: 'print', src: photo('campfire'), w: 150, h: 120, pin: '#3e8a7a' },
    { type: 'print', src: photo('party'), w: 150, h: 130, tape: 2 },
  ],
  [
    { type: 'tickets' },
    { type: 'frame', src: photo('big-win'), w: 130, h: 170, finish: 'white' },
    { type: 'print', src: photo('wedding-day'), w: 150, h: 120, pin: '#c9584f' },
    { type: 'frame', src: photo('kids-meadow'), w: 150, h: 125, finish: 'white' },
    { type: 'polaroid', src: photo('old-friends'), w: 140, h: 112, caption: 'best buddies', tape: 4 },
  ],
  [
    { type: 'polaroid', src: photo('little-champ'), w: 140, caption: 'little champ', tape: 5 },
    { type: 'print', src: photo('heart-hands'), w: 140, h: 108, tape: 2 },
    { type: 'print', src: photo('bike-ride'), w: 140, h: 108, pin: '#e0a43c' },
  ],
  [
    { type: 'print', src: photo('hiker-lake'), w: 150, h: 150, pin: '#e0a43c' },
    { type: 'quote', w: 140, h: 175, finish: 'white', lines: ['Home is', 'wherever I’m', 'with you.'], size: 20, wash: true },
    { type: 'frame', src: photo('group-hug'), w: 150, h: 130, finish: 'white' },
    { type: 'polaroid', src: photo('art-day'), w: 140, caption: 'art day', tape: 6 },
    { type: 'print', src: photo('sunny-smile'), w: 150, h: 130, tape: 1 },
  ],
];

/** Extra columns for wider screens, added alternately on the left and right. */
const EXTRA_COLUMNS = [
  [
    { type: 'print', src: photo('pure-joy'), w: 150, h: 120, tape: 2 },
    { type: 'frame', src: photo('family-sea'), w: 210, h: 170, finish: 'white', sticker: { kind: 'pill', text: 'forever ♡', color: '#e46a8a', corner: 'tr', tilt: 6 } },
    { type: 'polaroid', src: photo('baby-toys'), w: 140, caption: 'first toys', tape: 5 },
    { type: 'note', w: 140, h: 140, bg: '#f7eedb', size: 26, tape: 3, text: ['the best is', 'yet to come'] },
    { type: 'print', src: photo('coffee-laugh'), w: 150, h: 130, pin: '#c9584f' },
  ],
  [
    { type: 'frame', src: photo('baby-first-bite'), w: 140, h: 150, finish: 'white' },
    { type: 'print', src: photo('portrait-pink'), w: 140, h: 170, tape: 1 },
    { type: 'print', src: photo('hat-smile'), w: 150, h: 120, pin: '#3e8a7a' },
    { type: 'frame', src: photo('good-times'), w: 210, h: 170, finish: 'white' },
    { type: 'polaroid', src: photo('patio-dinner'), w: 150, h: 120, caption: 'dinner nights', tape: 4 },
  ],
  [
    { type: 'polaroid', src: photo('kids-laughing'), w: 150, h: 120, caption: 'pure giggles', tape: 6 },
    { type: 'quote', w: 140, h: 170, finish: 'white', lines: ['Life is a', 'beautiful'], emphasis: 'journey.', size: 19 },
    { type: 'print', src: photo('street-laughs'), w: 150, h: 120, tape: 2 },
    { type: 'frame', src: photo('street-friends'), w: 150, h: 125, finish: 'white' },
    { type: 'print', src: photo('together'), w: 140, h: 170, pin: '#e0a43c' },
  ],
  [
    { type: 'frame', src: photo('graduation'), w: 150, h: 130, finish: 'white' },
    { type: 'note', w: 140, h: 150, bg: '#fbe0d7', size: 25, tape: 1, text: ['say yes to', 'new adventures'] },
    { type: 'print', src: photo('city-wander'), w: 130, h: 165, pin: '#c9584f' },
    { type: 'frame', src: photo('golden-hour'), w: 150, h: 110, finish: 'white' },
  ],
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
const TOP_OFFSETS = [26, 64, 16, 48, 34, 16, 56, 28, 42, 20, 60, 30];
const BOTTOM_OFFSETS = [40, 18, 52, 22, 16, 44, 20, 34, 24, 50, 16, 38];
const MIN_GAP = 34;
const MAX_GAP = 54;
const SIDE_JITTER = [-8, 10, -4, 12, -12, 6, -6, 8, 2, -10];

/**
 * Stacks one column's items from its own top offset down to its own bottom
 * offset, spreading the spare height as gaps, so no row lines up across columns.
 */
function layoutColumn(column, x0, width, key, wallHeight) {
  const sizes = column.map((item) => naturalSize(item));
  const used = sizes.reduce((sum, s) => sum + s.h * ITEM_SCALE, 0);
  const bottom = BOTTOM_OFFSETS[key % BOTTOM_OFFSETS.length];
  // Keep the space between items within MIN_GAP–MAX_GAP: a crowded column starts
  // higher up, and a sparse one keeps the extra space below its last item.
  const spare = (top) => (wallHeight - top - bottom - used) / (column.length - 1);
  let top = TOP_OFFSETS[key % TOP_OFFSETS.length];
  if (spare(top) < MIN_GAP) top = Math.max(8, wallHeight - bottom - used - MIN_GAP * (column.length - 1));
  const gap = Math.min(MAX_GAP, Math.max(MIN_GAP, spare(top)));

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
      y,
      rotate: 0, // hung straight
    };
    y += h + gap;
    return placed;
  });
}

const isQuote = (item) => item.type === 'quote' || item.type === 'note';

/** Which row the quote card sits in, cycled so quotes don't line up across columns. */
const QUOTE_ROWS = [1, 3, 0, 2];

/**
 * Lays the items out so that about every `every`-th column holds exactly one
 * quote card and the columns between hold only photos. Uses as many columns as
 * the photos can fill completely; quotes and photos that don't fit are left out.
 */
function arrangeWithQuotes(columns, rows, every) {
  const all = columns.flatMap(({ col }) => col);
  // Proper quotes first, then the handwritten notes.
  const quotes = [...all.filter((i) => i.type === 'quote'), ...all.filter((i) => i.type === 'note')];
  const photos = all.filter((i) => !isQuote(i));

  let n = Math.floor(all.length / rows);
  let q = Math.round(n / every);
  while (n > 0 && (q > quotes.length || n * rows - q > photos.length)) {
    n -= 1;
    q = Math.round(n / every);
  }

  // Spread the quote columns evenly through the strip.
  const quoteAt = new Map();
  for (let i = 0; i < q; i++) quoteAt.set(Math.round((i * n) / q) + 1, i);

  let next = 0;
  return Array.from({ length: n }, (_, c) => {
    if (!quoteAt.has(c)) {
      const col = photos.slice(next, next + rows);
      next += rows;
      return { col, key: c };
    }
    const i = quoteAt.get(c);
    const col = photos.slice(next, next + rows - 1);
    next += rows - 1;
    col.splice(QUOTE_ROWS[i % QUOTE_ROWS.length], 0, quotes[i]);
    return { col, key: c };
  });
}

/**
 * Builds one strip of the wall with `rows` items in every column, side by side.
 * With `quoteEvery`, about every that-many-th column holds one quote card.
 * The landing page repeats this strip and slides it sideways for an endless
 * horizontal scroll.
 */
export function buildWall(rows, { quoteEvery } = {}) {
  const columns = [
    ...EXTRA_COLUMNS.filter((_, i) => i % 2 === 0).reverse().map((col) => ({ col, key: BASE_COLUMNS.length + EXTRA_COLUMNS.indexOf(col) })),
    ...BASE_COLUMNS.map((col, i) => ({ col, key: i })),
    ...EXTRA_COLUMNS.filter((_, i) => i % 2 === 1).map((col) => ({ col, key: BASE_COLUMNS.length + EXTRA_COLUMNS.indexOf(col) })),
  ];
  const height = rows * ROW_HEIGHT;
  const build = (fitted) => ({
    width: fitted.reduce((sum, { col }) => sum + columnWidth(col), 0),
    height,
    items: fitted.flatMap(({ col, key }, c) => {
      const x0 = fitted.slice(0, c).reduce((sum, f) => sum + columnWidth(f.col), 0);
      return layoutColumn(col, x0, columnWidth(col), key, height);
    }),
  });

  if (quoteEvery) return build(arrangeWithQuotes(columns, rows, quoteEvery));

  // Taller columns than the hand-made ones: refill columns from every item in
  // order. A few leftover items that can't fill a whole column are left out,
  // so no column is short.
  if (rows > Math.max(...columns.map(({ col }) => col.length))) {
    const all = columns.flatMap(({ col }) => col);
    const fitted = [];
    for (let i = 0; i + rows <= all.length; i += rows) fitted.push({ col: all.slice(i, i + rows), key: fitted.length });
    return build(fitted);
  }

  // Keep `rows` items per column. Items that don't fit first top up any short
  // column, then the rest are gathered into extra columns spread evenly through
  // the strip, so there are no gaps and every item still appears once.
  const spill = columns.flatMap(({ col }) => col.slice(rows));
  const fitted = columns.map(({ col, key }) => {
    const kept = col.slice(0, rows);
    while (kept.length < rows && spill.length) kept.push(spill.shift());
    return { col: kept, key };
  });
  const spillColumns = [];
  for (let i = 0; i < spill.length; i += rows) spillColumns.push(spill.slice(i, i + rows));
  const totalKeys = BASE_COLUMNS.length + EXTRA_COLUMNS.length;
  spillColumns.forEach((col, i) => {
    const at = Math.round(((i + 1) * (fitted.length + 1)) / (spillColumns.length + 1));
    fitted.splice(at, 0, { col, key: totalKeys + i });
  });
  return build(fitted);
}
