/** A 4-point spacing scale, radii and shadows shared by every screen. */
export const spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  huge: 44,
} as const;

export const radius = {
  sm: 10,
  md: 14,
  lg: 20,
  card: 28,
  pill: 999,
} as const;

/** Minimum size of anything tappable (Apple HIG / Material guidance). */
export const TOUCH_TARGET = 44;

export const shadows = {
  soft: {
    shadowColor: '#28190a',
    shadowOpacity: 0.16,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  float: {
    shadowColor: '#140c06',
    shadowOpacity: 0.32,
    shadowRadius: 30,
    shadowOffset: { width: 0, height: 18 },
    elevation: 12,
  },
  cta: {
    shadowColor: '#c83c14',
    shadowOpacity: 0.45,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
} as const;
