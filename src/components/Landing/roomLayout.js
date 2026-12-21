import { buildWall } from './wallItems';

/**
 * Where everything on the landing page goes, for a screen of a given size.
 * Shared by the web landing page (Landing.jsx) and the mobile app
 * (mobile/src/features/landing/components/LandingScene.tsx), so the web's
 * phone view and the app lay out the room with exactly the same numbers.
 *
 * Wide screens (>= WIDE_SCREEN): 3 rows of large photos, card in the corner.
 * Smaller screens: 5 rows of photos when they fit at their usual size, else
 * 4; a taller floor (room for tabs later); the card centered.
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
/** The top of the sunflower on the sideboard, the tallest thing in the room, in the same units. */
const FURNITURE_TOP = 500;
/** Minimum floor height on smaller screens, in px, so tabs can sit on it later. */
export const FLOOR_MIN = 56;
/** Bare wall above the photos on smaller screens, in px. */
const TOP_GAP = 20;
/** Bare wall between the lowest photos and the furniture: at least this, in px. */
const BOTTOM_GAP = 16;
/** 5 rows are used while their photos stay at least this share of their usual size; otherwise 4. */
const FIVE_ROWS_MIN = 0.92;

/**
 * @param {number} w screen width
 * @param {number} h screen height (inside the safe area, in the app)
 */
export function layoutRoom(w, h) {
  // Furniture grows with the screen, from phone size up to full desktop size.
  const roomScale = Math.min(0.6, h / 1500, Math.max(0.3, w / 2400));
  const bottomGap = Math.max(BOTTOM_GAP, h * 0.035);

  if (w >= WIDE_SCREEN) {
    const pad = Math.round(Math.min(16, Math.max(8, h * 0.012)));
    const wall = WALLS.wide;
    const scale = (h - COUCH_TOP * roomScale - bottomGap - pad) / wall.height;
    return finish({ w, wall, scale, pad, roomScale, floorLift: 0, floorHeight: 120 * roomScale });
  }

  const floorLift = Math.max(0, FLOOR_MIN - 120 * roomScale);
  const pad = TOP_GAP;
  // The photos' usual size: 5 rows filling the wall down to the couch back.
  const usual = (h - COUCH_TOP * roomScale - bottomGap - pad) / WALLS.five.height;
  // The space actually free: above the raised floor and clear of the sideboard's lamp and sunflower.
  const room = h - floorLift - FURNITURE_TOP * roomScale - bottomGap - pad;
  const five = room / WALLS.five.height;
  const [wall, scale] = five >= usual * FIVE_ROWS_MIN ? [WALLS.five, five] : [WALLS.four, Math.min(usual, room / WALLS.four.height)];
  return finish({ w, wall, scale, pad, roomScale, floorLift, floorHeight: 120 * roomScale + floorLift });
}

/** Adds how many copies of the wall strip keep the screen covered while it scrolls. */
function finish(layout) {
  const copies = Math.ceil(layout.w / layout.scale / layout.wall.width) + 1;
  return { ...layout, copies };
}
