import { buildWall } from './wallItems';

/**
 * Where everything on the landing page goes, for a screen of a given size.
 * Shared by the web landing page (Landing.jsx) and the mobile app
 * (mobile/src/features/landing/components/LandingScene.tsx), so the web's
 * phone view and the app lay out the room with exactly the same numbers.
 *
 * Wide screens (>= WIDE_SCREEN): 3 rows of large photos, card in the corner.
 * Medium screens (web only, TABLET up to WIDE_SCREEN): 4 rows of photos, the card centered.
 * Smaller screens (phones; tablets too in the app) stack everything, with no card:
 *   the logo at the top, 4 rows of photos, then the "Every moment deserves…"
 *   heading and the main button on the bare wall, the furniture and the floor.
 */
export const WIDE_SCREEN = 1024;

export const WALLS = {
  // Both walls hold the same 24 items (see wallItems.js).
  wide: buildWall(3),
  four: buildWall(4),
};

/** How far the couch back rises above the bottom of the screen, in room-scene units (see Room.jsx). */
const COUCH_TOP = 433;
/** The top of the sunflower on the sideboard, the tallest thing in the room, in the same units (measured). */
const FURNITURE_TOP = 485;
/** Bare wall between the lowest photos and the furniture on wide screens: at least this, in px. */
const BOTTOM_GAP = 16;
/**
 * How much of the couch is hidden past the left edge, in room-scene units:
 * wide screens show all three seats; smaller screens two and a half.
 */
const COUCH_CUT = { wide: 200, stacked: 255 };

/** Share of the space above the couch that the wall fills on wide screens. */
const WIDE_WALL_FILL = 0.9;
/** Screens at least this wide (but below WIDE_SCREEN) are tablets: bigger logo and heading. */
export const TABLET = 640;

/**
 * The stacked layout of smaller screens, in px from the top of the screen
 * (inside the safe area, in the app) down to the floor.
 */
const STACK = {
  // heading: the heading and the button under it, together.
  phone: { logoTop: 14, logo: 112, heading: 144 },
  tablet: { logoTop: 26, logo: 164, heading: 168 },
  /** Bare wall between the button and the top of the sunflower. */
  furnitureGap: 6,
  /** Bare wall between the photos and the heading below them. */
  wallGap: 8,
};

/** Minimum floor height on smaller screens, in px (room for tabs later). */
export const FLOOR_MIN = 56;
/** The mobile app: a little taller floor, and the stacked layout on tablets too. */
export const APP_LAYOUT = { floorMin: 66, stackBelow: Infinity };

/**
 * @param {number} w screen width
 * @param {number} h screen height (inside the safe area, in the app)
 * @param {{ floorMin?: number, stackBelow?: number }} [options] floorMin: minimum floor height on
 *   smaller screens; stackBelow: screens narrower than this use the stacked layout
 */
export function layoutRoom(w, h, { floorMin = FLOOR_MIN, stackBelow = TABLET } = {}) {
  // Furniture grows with the screen, from phone size up to full desktop size.
  const roomScale = Math.min(0.6, h / 1500, Math.max(0.3, w / 2400));
  const bottomGap = Math.max(BOTTOM_GAP, h * 0.035);

  if (w >= WIDE_SCREEN) {
    const top = Math.round(Math.min(16, Math.max(8, h * 0.012)));
    const wall = WALLS.wide;
    // The wall fills WIDE_WALL_FILL of the height above the couch, with the
    // rest split as bare wall above and below it.
    const room = h - COUCH_TOP * roomScale - bottomGap - top;
    const scale = (room * WIDE_WALL_FILL) / wall.height;
    const pad = Math.round(top + (room * (1 - WIDE_WALL_FILL)) / 2);
    return finish({ stacked: false, w, wall, scale, pad, roomScale, couchCut: COUCH_CUT.wide, floorLift: 0, floorHeight: 120 * roomScale, cardBottom: 300 * roomScale });
  }

  if (w >= stackBelow) {
    // Medium screens: 4 rows of photos above the furniture, the card centered over them.
    const floorLift = Math.max(0, floorMin - 120 * roomScale);
    const pad = 20;
    const wall = WALLS.four;
    const scale = (h - floorLift - FURNITURE_TOP * roomScale - 10 - pad) / wall.height;
    const cardBottom = 300 * roomScale + Math.max(0, 66 - 120 * roomScale);
    return finish({ stacked: false, w, wall, scale, pad, roomScale, couchCut: COUCH_CUT.wide, floorLift, floorHeight: 120 * roomScale + floorLift, cardBottom });
  }

  // Stacked: logo, 4 rows of photos, heading and button, furniture, floor.
  const tablet = w >= TABLET;
  const sizes = tablet ? STACK.tablet : STACK.phone;
  const floorLift = Math.max(0, floorMin - 120 * roomScale);
  const furnitureTop = floorLift + FURNITURE_TOP * roomScale + STACK.furnitureGap;
  const logoTop = sizes.logoTop;
  const pad = logoTop + sizes.logo;
  const headingTop = h - furnitureTop - sizes.heading;
  const wall = WALLS.four;
  const scale = Math.max(0.1, headingTop - STACK.wallGap - pad) / wall.height;
  return finish({
    stacked: true,
    tablet,
    w,
    wall,
    scale,
    pad,
    logoTop,
    headingTop,
    headingHeight: sizes.heading,
    roomScale,
    couchCut: COUCH_CUT.stacked,
    floorLift,
    floorHeight: 120 * roomScale + floorLift,
    cardBottom: 0,
  });
}

/** Adds how many copies of the wall strip keep the screen covered while it scrolls. */
function finish(layout) {
  const copies = Math.ceil(layout.w / layout.scale / layout.wall.width) + 1;
  return { ...layout, copies };
}
