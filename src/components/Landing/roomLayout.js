import { buildWall } from './wallItems';

/**
 * Where everything on the landing page goes, for a screen of a given size.
 * Shared by the web landing page (Landing.jsx) and the mobile app
 * (mobile/src/features/landing/components/LandingScene.tsx), so the web's
 * phone view and the app lay out the room with exactly the same numbers.
 *
 * Wide screens (>= WIDE_SCREEN): 3 rows of large photos, card in the corner.
 * Smaller screens: always 5 rows of photos, in the same order on web and app; a taller floor (room for tabs later); the card centered.
 */
export const WIDE_SCREEN = 1024;

export const WALLS = {
  // The wide wall is one strip of 12 columns, using the first 16 regular photos.
  wide: buildWall(3, { columns: 12, small: true, photoLimit: 16 }),
  five: buildWall(5),
};

/** How far the couch back rises above the bottom of the screen, in room-scene units (see Room.jsx). */
const COUCH_TOP = 433;
/** The top of the sunflower on the sideboard, the tallest thing in the room, in the same units (measured). */
const FURNITURE_TOP = 485;
/** Minimum floor height on smaller screens, in px, so tabs can sit on it later. */
export const FLOOR_MIN = 56;
/**
 * The mobile app: a 10pt taller floor, and no gap between the lowest photos
 * and the sunflower, so its wall is exactly as tall as the web's.
 */
export const APP_LAYOUT = { floorMin: 66, bottomGap: 0 };
/** Bare wall above the photos on smaller screens, in px. */
const TOP_GAP = 20;
/** Bare wall between the lowest photos and the furniture on wide screens: at least this, in px. */
const BOTTOM_GAP = 16;
/** Bare wall between the lowest photos and the top of the sunflower on smaller screens, in px. */
const PHONE_BOTTOM_GAP = 10;

/**
 * @param {number} w screen width
 * @param {number} h screen height (inside the safe area, in the app)
 * @param {{ floorMin?: number, bottomGap?: number }} [options] on smaller screens:
 *   floorMin: minimum floor height; bottomGap: bare wall between the lowest photos and the sunflower
 */
export function layoutRoom(w, h, { floorMin = FLOOR_MIN, bottomGap: phoneBottomGap = PHONE_BOTTOM_GAP } = {}) {
  // Furniture grows with the screen, from phone size up to full desktop size.
  const roomScale = Math.min(0.6, h / 1500, Math.max(0.3, w / 2400));
  const bottomGap = Math.max(BOTTOM_GAP, h * 0.035);

  if (w >= WIDE_SCREEN) {
    const pad = Math.round(Math.min(16, Math.max(8, h * 0.012)));
    const wall = WALLS.wide;
    const scale = (h - COUCH_TOP * roomScale - bottomGap - pad) / wall.height;
    return finish({ w, wall, scale, pad, roomScale, floorLift: 0, floorHeight: 120 * roomScale, cardBottom: 300 * roomScale });
  }

  const floorLift = Math.max(0, floorMin - 120 * roomScale);
  const pad = TOP_GAP;
  // The space actually free: above the raised floor, ending just above the sunflower.
  const room = h - floorLift - FURNITURE_TOP * roomScale - phoneBottomGap - pad;
  // Always 5 rows, filling that space.
  const wall = WALLS.five;
  const scale = room / wall.height;
  // The card is centred in the space above this, the same on web and app
  // (measured from the app's raised floor, so both put it in the same place).
  const cardBottom = 300 * roomScale + Math.max(0, APP_LAYOUT.floorMin - 120 * roomScale);
  return finish({ w, wall, scale, pad, roomScale, floorLift, floorHeight: 120 * roomScale + floorLift, cardBottom });
}

/** Adds how many copies of the wall strip keep the screen covered while it scrolls. */
function finish(layout) {
  const copies = Math.ceil(layout.w / layout.scale / layout.wall.width) + 1;
  return { ...layout, copies };
}
