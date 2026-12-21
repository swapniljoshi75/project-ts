export const APP_NAME = 'touchstack';
export const APP_TAGLINE = 'a wall of moments';

/** How long a one-time code stays valid, and how soon a new one can be requested. */
export const OTP_LENGTH = 6;
export const OTP_TTL_SECONDS = 5 * 60;
export const OTP_RESEND_SECONDS = 30;
export const OTP_MAX_ATTEMPTS = 5;

/** How long a session lasts before the user must sign in again. */
export const SESSION_TTL_DAYS = 30;

export const USERNAME_MIN = 3;
export const USERNAME_MAX = 30;

/** Youngest age allowed to create a profile. */
export const MIN_AGE_YEARS = 13;
export const OLDEST_BIRTH_YEAR = 1900;

/** The splash screen stays up at least this long, so it never just flashes. */
export const SPLASH_MIN_MS = 1400;
