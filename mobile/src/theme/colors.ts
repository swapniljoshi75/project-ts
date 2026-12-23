/**
 * Colour tokens, taken from the web landing page (src/index.css in the web app).
 * The room has two moods: daylight (lamp off) and evening (lamp on), switched
 * by the lamp on the sideboard, just like on the web.
 */
export const brand = {
  /** The logo, couch and call-to-action red-orange. */
  accent: '#e4502a',
  accentLight: '#f6693c',
  accentDark: '#dc4524',
  /** The lamp's warm glow. */
  glow: '#ffd28c',
  success: '#3e8a7a',
  successSoft: '#e3f0ec',
  danger: '#c9443a',
  dangerSoft: '#fbe4e0',
  /** Tape, pins and sticker colours used on the wall. */
  teal: '#4f8a83',
  mustard: '#e0a43c',
  rose: '#e46a8a',
} as const;

export const wood = {
  floorTop: '#8a5a36',
  floorBottom: '#6e4527',
  seam: 'rgba(60, 30, 10, 0.22)',
  dark: '#5a3418',
  sideboardTop: '#b06a37',
  sideboardBottom: '#8f5026',
} as const;

export type Palette = {
  mode: 'light' | 'dark';
  /** The painted wall behind everything. */
  wall: string;
  /** Page background outside the wall (status bar area). */
  page: string;
  paper: string;
  cream: string;
  /** Cards and sheets that float over the wall. */
  card: string;
  cardEnd: string;
  cardBorder: string;
  ink: string;
  inkSoft: string;
  inkMuted: string;
  field: string;
  fieldBorder: string;
  fieldBorderFocus: string;
  divider: string;
  baseboardTop: string;
  baseboardBottom: string;
  /** How much the room's furniture is dimmed (1 = full daylight). */
  roomBrightness: number;
  scrim: string;
};

export const lightPalette: Palette = {
  mode: 'light',
  wall: '#f4f5f7',
  page: '#f4f5f7',
  paper: '#fbf8f3',
  cream: '#f5efe6',
  card: '#ffffff',
  cardEnd: '#fffdfa',
  cardBorder: 'rgba(43, 36, 32, 0.06)',
  ink: '#2b2420',
  inkSoft: '#6b5f55',
  inkMuted: '#9a8c80',
  field: '#fbf8f3',
  fieldBorder: '#e6ddd0',
  fieldBorderFocus: brand.accent,
  divider: '#efe7dc',
  baseboardTop: '#fbf8f3',
  baseboardBottom: '#e9e2d7',
  roomBrightness: 1,
  scrim: 'rgba(30, 18, 8, 0.45)',
};

/** The app outside the landing page: the same cool-mist page, white cards, the same ink and accent. */
export const whitePalette: Palette = {
  ...lightPalette,
  wall: '#f4f5f7',
  page: '#f4f5f7',
  paper: '#ffffff',
  cream: '#f7f4ef',
  card: '#ffffff',
  cardEnd: '#ffffff',
  cardBorder: 'rgba(43, 36, 32, 0.08)',
  field: '#f8f6f3',
  fieldBorder: '#ebe6df',
  divider: '#efebe5',
};

export const darkPalette: Palette = {
  mode: 'dark',
  wall: '#2a2c30',
  page: '#1c1d20',
  paper: '#26282c',
  cream: '#24262a',
  card: '#26282c',
  cardEnd: '#202226',
  cardBorder: 'rgba(255, 255, 255, 0.06)',
  ink: '#eef0f3',
  inkSoft: '#b4b8bf',
  inkMuted: '#80858d',
  field: '#202226',
  fieldBorder: '#363940',
  fieldBorderFocus: brand.glow,
  divider: '#33363c',
  baseboardTop: '#3e4146',
  baseboardBottom: '#383b40',
  roomBrightness: 0.55,
  scrim: 'rgba(0, 0, 0, 0.6)',
};
