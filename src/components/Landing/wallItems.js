/**
 * Sample items hung on the landing-page wall. Purely decorative: they show new
 * visitors what a wall can hold (photos, polaroids, paintings, quotes, tickets).
 *
 * Items are laid out as a staggered masonry, one column per 180px of a wall
 * that is 900px tall and scaled to the screen height. Wider screens get extra
 * columns at the sides. Every item appears once.
 * Image credits: public/wall/CREDITS.md.
 */

const photo = (name) => `/wall/${name}.jpg`;

export const WALL_HEIGHT = 900;
export const COLUMN_WIDTH = 180;

/** Items are drawn a little smaller than their natural size so the wall breathes. */
export const ITEM_SCALE = 0.84;

/** The core wall, always shown. */
const BASE_COLUMNS = [
  [
    { type: 'polaroid', src: photo('friends-sunset'), w: 150, h: 132, caption: 'best summer', tape: 1 },
    { type: 'frame', src: photo('art-starry-night'), w: 150, h: 130, finish: 'gold' },
    { type: 'print', src: photo('toddler-joy'), w: 140, h: 180, tape: 2 },
    { type: 'frame', src: photo('art-woman-with-parasol'), w: 140, h: 180, finish: 'white' },
    { type: 'print', src: photo('hiking-friends'), w: 150, h: 120, tape: 4 },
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
    { type: 'frame', src: photo('art-almond-blossom'), w: 140, h: 170, finish: 'oak' },
    { type: 'print', src: photo('mom-kids-sofa'), w: 150, h: 120, tape: 2 },
    { type: 'frame', src: photo('art-boating-party'), w: 150, h: 130, finish: 'gold' },
    { type: 'print', src: photo('family-beach'), w: 150, h: 170, pin: '#3e8a7a' },
  ],
  [
    { type: 'frame', src: photo('art-great-wave'), w: 150, h: 125, finish: 'black' },
    { type: 'print', src: photo('friends-together'), w: 150, h: 120, pin: '#3e8a7a' },
    { type: 'print', src: photo('pug'), w: 140, h: 160, tape: 5 },
    { type: 'polaroid', src: photo('kids-forest'), w: 140, caption: 'summer camp', tape: 1 },
    { type: 'print', src: photo('holding-hands'), w: 150, h: 120, tape: 6 },
  ],
  [
    { type: 'print', src: photo('mother-son-beach'), w: 140, h: 175, tape: 3 },
    { type: 'print', src: photo('dinner-toast'), w: 150, h: 120, tape: 6 },
    { type: 'frame', src: photo('art-cafe-terrace'), w: 130, h: 170, finish: 'black' },
    { type: 'print', src: photo('campfire'), w: 150, h: 120, pin: '#3e8a7a' },
    { type: 'print', src: photo('party'), w: 150, h: 130, tape: 2 },
  ],
  [
    { type: 'tickets' },
    { type: 'frame', src: photo('art-the-kiss'), w: 130, h: 170, finish: 'gold' },
    { type: 'print', src: photo('wedding-day'), w: 150, h: 120, pin: '#c9584f' },
    { type: 'frame', src: photo('art-poppy-field'), w: 150, h: 125, finish: 'black' },
    { type: 'polaroid', src: photo('best-buddies'), w: 140, h: 112, caption: 'best buddies', tape: 4 },
  ],
  [
    { type: 'polaroid', src: photo('dog'), w: 140, caption: 'Bruno ♡', tape: 5 },
    { type: 'strip', srcs: [photo('booth-1'), photo('booth-2'), photo('booth-3')], w: 76, tape: 1 },
    { type: 'polaroid', src: photo('dad-kids'), w: 140, caption: 'Sunday', tape: 3 },
    { type: 'print', src: photo('heart-hands'), w: 130, h: 170, tape: 2 },
    { type: 'print', src: photo('lake-boat'), w: 150, h: 120, pin: '#e0a43c' },
  ],
  [
    { type: 'print', src: photo('hiker-lake'), w: 150, h: 150, pin: '#e0a43c' },
    { type: 'quote', w: 140, h: 175, finish: 'gold', lines: ['Home is', 'wherever I’m', 'with you.'], size: 20, wash: true },
    { type: 'frame', src: photo('art-irises'), w: 150, h: 130, finish: 'white' },
    { type: 'polaroid', src: photo('art-day'), w: 140, caption: 'art day', tape: 6 },
    { type: 'print', src: photo('beach-sunset'), w: 150, h: 130, tape: 1 },
  ],
];

/** Extra columns for wider screens, added alternately on the left and right. */
const EXTRA_COLUMNS = [
  [
    { type: 'print', src: photo('mountain-trip'), w: 150, h: 120, tape: 2 },
    { type: 'frame', src: photo('art-impression-sunrise'), w: 150, h: 125, finish: 'black' },
    { type: 'polaroid', src: photo('baby-toys'), w: 140, caption: 'first toys', tape: 5 },
    { type: 'note', w: 140, h: 140, bg: '#f7eedb', size: 26, tape: 3, text: ['the best is', 'yet to come'] },
    { type: 'print', src: photo('balloons'), w: 150, h: 130, pin: '#c9584f' },
  ],
  [
    { type: 'frame', src: photo('art-water-lilies'), w: 140, h: 150, finish: 'gold' },
    { type: 'print', src: photo('portrait-pink'), w: 140, h: 170, tape: 1 },
    { type: 'print', src: photo('wedding-chairs'), w: 150, h: 120, pin: '#3e8a7a' },
    { type: 'frame', src: photo('art-bedroom'), w: 150, h: 130, finish: 'white' },
    { type: 'polaroid', src: photo('turquoise-lake'), w: 150, h: 120, caption: 'lake days', tape: 4 },
  ],
  [
    { type: 'polaroid', src: photo('valley-view'), w: 150, h: 120, caption: 'road trip', tape: 6 },
    { type: 'quote', w: 140, h: 170, finish: 'oak', lines: ['Life is a', 'beautiful'], emphasis: 'journey.', size: 19 },
    { type: 'print', src: photo('confetti'), w: 150, h: 120, tape: 2 },
    { type: 'frame', src: photo('art-grande-jatte'), w: 150, h: 125, finish: 'gold' },
    { type: 'print', src: photo('bouquet'), w: 140, h: 165, pin: '#e0a43c' },
  ],
  [
    { type: 'frame', src: photo('art-moulin-galette'), w: 150, h: 130, finish: 'black' },
    { type: 'print', src: photo('travel-plans'), w: 140, h: 165, tape: 3 },
    { type: 'note', w: 140, h: 150, bg: '#fbe0d7', size: 25, tape: 1, text: ['say yes to', 'new adventures'] },
    { type: 'print', src: photo('flower'), w: 130, h: 165, pin: '#c9584f' },
    { type: 'frame', src: photo('art-wheatfield'), w: 150, h: 110, finish: 'oak' },
  ],
];

export const MIN_COLUMNS = BASE_COLUMNS.length;
export const MAX_COLUMNS = BASE_COLUMNS.length + EXTRA_COLUMNS.length;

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
const SIDE_JITTER = [-8, 10, -4, 12, -12, 6, -6, 8, 2, -10];

/**
 * Stacks one column's items for an endlessly scrolling loop: the column repeats
 * every WALL_HEIGHT, and the spare height is spread as equal gaps (including the
 * gap where the loop joins), starting at the column's own top offset so no row
 * lines up across columns.
 */
function layoutColumn(column, c, key) {
  const sizes = column.map((item) => naturalSize(item));
  const used = sizes.reduce((sum, s) => sum + s.h * ITEM_SCALE, 0);
  const gap = (WALL_HEIGHT - used) / column.length;

  let y = TOP_OFFSETS[key % TOP_OFFSETS.length];
  return column.map((item, i) => {
    const w = sizes[i].w * ITEM_SCALE;
    const h = sizes[i].h * ITEM_SCALE;
    const placed = {
      ...item,
      id: `${key}-${i}`,
      x: c * COLUMN_WIDTH + (COLUMN_WIDTH - w) / 2 + SIDE_JITTER[(key * 5 + i) % SIDE_JITTER.length],
      y,
      rotate: ((((key * 5 + i) * 7) % 7) - 3) * 0.7,
    };
    y += h + gap;
    return placed;
  });
}

// Seconds for one full loop of a column; varied so the wall never moves in lockstep.
const LOOP_SECONDS = [70, 84, 64, 78, 90, 68, 82, 74, 88, 66, 80, 72];

/**
 * Builds a wall with `count` columns (MIN_COLUMNS to MAX_COLUMNS): the core
 * columns in the middle, with extra columns added left, right, left, right.
 * Neighbouring columns scroll in opposite directions.
 */
export function buildWall(count) {
  const extras = EXTRA_COLUMNS.slice(0, Math.max(0, count - BASE_COLUMNS.length));
  const left = extras.filter((_, i) => i % 2 === 0).reverse();
  const right = extras.filter((_, i) => i % 2 === 1);
  const columns = [
    ...left.map((col) => ({ col, key: BASE_COLUMNS.length + EXTRA_COLUMNS.indexOf(col) })),
    ...BASE_COLUMNS.map((col, i) => ({ col, key: i })),
    ...right.map((col) => ({ col, key: BASE_COLUMNS.length + EXTRA_COLUMNS.indexOf(col) })),
  ];
  return {
    width: columns.length * COLUMN_WIDTH,
    columns: columns.map(({ col, key }, c) => ({
      key,
      items: layoutColumn(col, c, key),
      seconds: LOOP_SECONDS[key % LOOP_SECONDS.length],
      reverse: c % 2 === 1,
    })),
  };
}
