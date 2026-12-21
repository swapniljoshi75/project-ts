import { buildWall } from './wallItems';

/**
 * Where everything on the landing page goes, for a screen of a given size.
 * Shared by the web landing page (Landing.jsx) and the mobile app
 * (mobile/src/features/landing/components/LandingScene.tsx), so the web's
 * phone view and the app lay out the room with exactly the same numbers.
 *
 * Wide screens (>= WIDE_SCREEN): 3 rows of large photos, card in the corner.
 * Smaller screens: 4 rows of bigger photos (5 can be asked for), bigger
 * furniture, a taller floor (room for tabs later); the card centered.
 */
export const WIDE_SCREEN = 1024;

export const WALLS = {
  // The wide wall is one strip of 12 columns, using the first 16 regular photos.
  wide: buildWall(3, { columns: 12, small: true, photoLimit: 16 }),
  five: buildWall(5),
  four: buildWall(4),
};

/** How far the couch back rises above the bottom of the screen, in room-scene units (see Room.jsx). */
const COUCH_TOP = 433;
/** The top of the sunflower on the sideboard, the tallest thing in the room, in the same units (measured). */
const FURNITURE_TOP = 485;
/** Minimum floor height on smaller screens, in px: the web's phone view. */
export const FLOOR_MIN = 56;
/** The mobile app's settings: a taller floor to hold its tab bar. */
export const APP_LAYOUT = { floorMin: 76 };
/** On smaller screens the furniture is drawn this much taller (same width). */
const PHONE_FURNITURE_TALLER = 1.15;
/** Bare wall above the photos on smaller screens, in px. */
const TOP_GAP = 20;
/** Bare wall between the lowest photos and the furniture on wide screens: at least this, in px. */
const BOTTOM_GAP = 16;
/** Bare wall between the lowest photos and the top of the sunflower on smaller screens, in px. */
const PHONE_BOTTOM_GAP = 10;
/** 5 rows are used while their photos stay at least this share of their usual size; otherwise 4. */
const FIVE_ROWS_MIN = 0.85;

/**
 * @param {number} w screen width
 * @param {number} h screen height (inside the safe area, in the app)
 * @param {{ floorMin?: number, rows?: 4 | 5 }} [options]
 *   floorMin: minimum floor height on smaller screens;
 *   rows: photo rows on smaller screens (4 by default for bigger photos; 5 forces five)
 */
export function layoutRoom(w, h, { floorMin = FLOOR_MIN, rows = 4 } = {}) {
  // Furniture grows with the screen, from phone size up to full desktop size.
  const roomScale = Math.min(0.6, h / 1500, Math.max(0.3, w / 2400));
  const bottomGap = Math.max(BOTTOM_GAP, h * 0.035);

  if (w >= WIDE_SCREEN) {
    const pad = Math.round(Math.min(16, Math.max(8, h * 0.012)));
    const wall = WALLS.wide;
    const scale = (h - COUCH_TOP * roomScale - bottomGap - pad) / wall.height;
    return finish({ w, wall, scale, pad, roomScale, roomScaleY: roomScale, floorLift: 0, floorHeight: 120 * roomScale });
  }

  // roomScale sizes the furniture's width, roomScaleY its height (and all heights in the room).
  const roomScaleY = roomScale * PHONE_FURNITURE_TALLER;
  const floorLift = Math.max(0, floorMin - 120 * roomScaleY);
  const pad = TOP_GAP;
  // The photos' usual size: 5 rows filling the wall down to the couch back.
  const usual = (h - COUCH_TOP * roomScaleY - bottomGap - pad) / WALLS.five.height;
  // The space actually free: above the raised floor, ending just above the sunflower.
  const room = h - floorLift - FURNITURE_TOP * roomScaleY - PHONE_BOTTOM_GAP - pad;
  // The rows always fill that space; 4 bigger rows when 5 would get too small.
  const five = room / WALLS.five.height;
  const [wall, scale] = rows !== 4 && (rows === 5 || five >= usual * FIVE_ROWS_MIN) ? [WALLS.five, five] : [WALLS.four, room / WALLS.four.height];
  return finish({ w, wall, scale, pad, roomScale, roomScaleY, floorLift, floorHeight: 120 * roomScaleY + floorLift });
}

/** Adds how many copies of the wall strip keep the screen covered while it scrolls. */
function finish(layout) {
  const copies = Math.ceil(layout.w / layout.scale / layout.wall.width) + 1;
  return { ...layout, copies };
}
