/**
 * Sample items hung on the landing-page wall. Purely decorative: they show new
 * visitors what a wall can hold (photos, polaroids, paintings, quotes, tickets).
 *
 * Positions are in a fixed 1440 × 980 "wall space"; the wall is scaled to the
 * screen height, which keeps a margin above and below. Every item appears
 * once. Image credits: public/wall/CREDITS.md.
 */

const photo = (name) => `/wall/${name}.jpg`;

const COLS = [34, 206, 378, 550, 722, 894, 1066, 1238];
const ROW_HEIGHT = 218;

const GRID = [
  [
    { type: 'polaroid', src: photo('friends-sunset'), w: 150, h: 132, caption: 'best summer', tape: 1 },
    { type: 'frame', src: photo('art-starry-night'), w: 150, h: 130, finish: 'gold', dy: 10 },
    { type: 'quote', w: 140, h: 170, finish: 'white', lines: ['Collect', 'moments,'], emphasis: 'not things.', byline: 'Life note', size: 18 },
    { type: 'print', src: photo('wedding-rings'), w: 150, h: 120, pin: '#c9584f', dy: 20 },
    { type: 'frame', src: photo('art-great-wave'), w: 150, h: 125, finish: 'black', dy: 12 },
    { type: 'print', src: photo('mother-son-beach'), w: 140, h: 175, tape: 3 },
    { type: 'tickets', dy: 30 },
    { type: 'polaroid', src: photo('dog'), w: 140, caption: 'Bruno ♡', tape: 5 },
  ],
  [
    { type: 'print', src: photo('toddler-joy'), w: 140, h: 180, tape: 2 },
    { type: 'note', w: 140, h: 160, bg: '#e9dcc4', size: 24, tape: 4, dy: 6, text: ['“Not all those', 'who wander', 'are lost.”'] },
    { type: 'frame', src: photo('art-almond-blossom'), w: 140, h: 170, finish: 'oak' },
    { type: 'print', src: photo('friends-together'), w: 150, h: 120, pin: '#3e8a7a', dy: 20 },
    { type: 'print', src: photo('dinner-toast'), w: 150, h: 120, tape: 6, dy: 20 },
    { type: 'frame', src: photo('art-the-kiss'), w: 130, h: 170, finish: 'gold' },
    { type: 'strip', srcs: [photo('booth-1'), photo('booth-2'), photo('booth-3')], w: 76, dx: 40, tape: 1 },
    { type: 'print', src: photo('hiker-lake'), w: 150, h: 150, pin: '#e0a43c', dy: 6 },
  ],
  [
    { type: 'frame', src: photo('art-woman-with-parasol'), w: 140, h: 180, finish: 'white' },
    { type: 'polaroid', src: photo('family-sunset'), w: 150, h: 120, caption: 'family ♡', tape: 6 },
    { type: 'print', src: photo('mom-kids-sofa'), w: 150, h: 120, tape: 2, dy: 20 },
    { type: 'frame', src: photo('art-cafe-terrace'), w: 130, h: 170, finish: 'black' },
    { type: 'print', src: photo('wedding-day'), w: 150, h: 120, pin: '#c9584f', dy: 20 },
    { type: 'polaroid', src: photo('dad-kids'), w: 140, caption: 'Sunday', tape: 3 },
    { type: 'quote', w: 140, h: 175, finish: 'gold', lines: ['Home is', 'wherever I’m', 'with you.'], size: 20, wash: true },
    { type: 'frame', src: photo('art-irises'), w: 150, h: 130, finish: 'white', dy: 14 },
  ],
  [
    { type: 'print', src: photo('hiking-friends'), w: 150, h: 120, tape: 4, dy: 20 },
    { type: 'note', w: 140, h: 140, bg: '#fbe0d7', size: 27, tape: 5, dy: 10, text: ['enjoy the', 'little things ♡'] },
    { type: 'frame', src: photo('art-boating-party'), w: 150, h: 130, finish: 'gold', dy: 10 },
    { type: 'polaroid', src: photo('kids-forest'), w: 140, caption: 'summer camp', tape: 1 },
    { type: 'print', src: photo('campfire'), w: 150, h: 120, pin: '#3e8a7a', dy: 20 },
    { type: 'frame', src: photo('art-poppy-field'), w: 150, h: 125, finish: 'black', dy: 12 },
    { type: 'print', src: photo('heart-hands'), w: 130, h: 170, tape: 2 },
    { type: 'polaroid', src: photo('art-day'), w: 140, caption: 'art day', tape: 6 },
  ],
];

/** Flattens the grid into absolutely positioned items with a gentle, varied tilt. */
export const WALL_ITEMS = GRID.flatMap((row, r) =>
  row.map((item, c) => ({
    ...item,
    id: `${r}-${c}`,
    x: COLS[c] + (r % 2) * 14 + (item.dx ?? 0),
    y: 72 + r * ROW_HEIGHT + (item.dy ?? 0),
    rotate: ((((r * 8 + c) * 7) % 5) - 2) * 0.6,
  })),
);

export const WALL_WIDTH = 1440;
export const WALL_HEIGHT = 980;

/** Items are drawn a little smaller than their slot so the wall breathes. */
export const ITEM_SCALE = 0.84;
