/**
 * Sample items hung on the landing-page wall. Purely decorative: they show new
 * visitors what a wall can hold (photos, polaroids, quotes, notes, stickers, tickets).
 *
 * Items are laid out as a staggered masonry, four items per column, one column
 * per 180px of a wall that is 720px tall and scaled to fit the space above the
 * room's furniture. Every item appears once.
 * Image credits: public/wall/CREDITS.md.
 */

const photo = (name) => `/wall/${name}.jpg`;

export const WALL_HEIGHT = 720;

/** Items stacked in each column of the wall. */
export const ROWS = 4;
export const COLUMN_WIDTH = 180;

/** Items are drawn a little smaller than their natural size so the wall breathes. */
export const ITEM_SCALE = 0.8;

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
    { type: 'print', src: photo('family-beach'), w: 140, h: 150, pin: '#3e8a7a' },
  ],
  [
    { type: 'frame', src: photo('couple-sunset'), w: 150, h: 125, finish: 'white', sticker: { kind: 'heart', color: '#e4502a', corner: 'tr', tilt: 10 } },
    { type: 'print', src: photo('friends-together'), w: 150, h: 120, pin: '#3e8a7a' },
    { type: 'print', src: photo('lazy-sunday'), w: 200, h: 200, tape: 5 },
    { type: 'polaroid', src: photo('kids-forest'), w: 130, caption: 'summer camp', tape: 1 },
    { type: 'print', src: photo('holding-hands'), w: 150, h: 120, tape: 6 },
  ],
  [
    { type: 'print', src: photo('mother-son-beach'), w: 190, h: 225, tape: 3 },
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
    { type: 'strip', srcs: [photo('booth-1'), photo('booth-2'), photo('booth-3')], w: 105, tape: 1 },
    { type: 'polaroid', src: photo('dad-kids'), w: 185, caption: 'Sunday', tape: 3 },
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
    { type: 'print', src: photo('study-buddies'), w: 190, h: 220, tape: 3, sticker: { kind: 'pill', text: 'we did it!', color: '#3e8a7a', tilt: -6 } },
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
const MIN_GAP = 50;
const MAX_GAP = 80;
const SIDE_JITTER = [-8, 10, -4, 12, -12, 6, -6, 8, 2, -10];

/**
 * Stacks one column's items from its own top offset down to its own bottom
 * offset, spreading the spare height as gaps, so no row lines up across columns.
 */
function layoutColumn(column, c, key) {
  const sizes = column.map((item) => naturalSize(item));
  const used = sizes.reduce((sum, s) => sum + s.h * ITEM_SCALE, 0);
  const bottom = BOTTOM_OFFSETS[key % BOTTOM_OFFSETS.length];
  // Keep the space between items within MIN_GAP–MAX_GAP: a crowded column starts
  // higher up, and a sparse one keeps the extra space below its last item.
  const spare = (top) => (WALL_HEIGHT - top - bottom - used) / (column.length - 1);
  let top = TOP_OFFSETS[key % TOP_OFFSETS.length];
  if (spare(top) < MIN_GAP) top = Math.max(8, WALL_HEIGHT - bottom - used - MIN_GAP * (column.length - 1));
  const gap = Math.min(MAX_GAP, Math.max(MIN_GAP, spare(top)));

  let y = top;
  return column.map((item, i) => {
    const w = sizes[i].w * ITEM_SCALE;
    const h = sizes[i].h * ITEM_SCALE;
    const placed = {
      ...item,
      id: `${key}-${i}`,
      x: c * COLUMN_WIDTH + (COLUMN_WIDTH - w) / 2 + SIDE_JITTER[(key * 5 + i) % SIDE_JITTER.length],
      y,
      rotate: 0, // hung straight
    };
    y += h + gap;
    return placed;
  });
}

/**
 * Builds one strip of the wall with every column side by side. The landing
 * page repeats this strip and slides it sideways for an endless horizontal scroll.
 */
export function buildWall() {
  const columns = [
    ...EXTRA_COLUMNS.filter((_, i) => i % 2 === 0).reverse().map((col) => ({ col, key: BASE_COLUMNS.length + EXTRA_COLUMNS.indexOf(col) })),
    ...BASE_COLUMNS.map((col, i) => ({ col, key: i })),
    ...EXTRA_COLUMNS.filter((_, i) => i % 2 === 1).map((col) => ({ col, key: BASE_COLUMNS.length + EXTRA_COLUMNS.indexOf(col) })),
  ];

  // Keep ROWS items per column. The items that don't fit are gathered into extra
  // columns, spread evenly through the strip, so every item still appears once.
  const spill = columns.flatMap(({ col }) => col.slice(ROWS));
  const fitted = columns.map(({ col, key }) => ({ col: col.slice(0, ROWS), key }));
  const spillColumns = [];
  for (let i = 0; i < spill.length; i += ROWS) spillColumns.push(spill.slice(i, i + ROWS));
  const totalKeys = BASE_COLUMNS.length + EXTRA_COLUMNS.length;
  spillColumns.forEach((col, i) => {
    const at = Math.round(((i + 1) * (fitted.length + 1)) / (spillColumns.length + 1));
    fitted.splice(at, 0, { col, key: totalKeys + i });
  });

  return {
    width: fitted.length * COLUMN_WIDTH,
    items: fitted.flatMap(({ col, key }, c) => layoutColumn(col, c, key)),
  };
}
