import { Platform } from 'react-native';

/**
 * Environment configuration, from EXPO_PUBLIC_* variables (see .env.example).
 * Expo inlines these at build time, so nothing secret may go in them. Google
 * OAuth client IDs are public identifiers, not secrets.
 */
const isDev = typeof __DEV__ !== 'undefined' ? __DEV__ : process.env.NODE_ENV !== 'production';

/** The API on this computer: the Android emulator reaches it at 10.0.2.2. */
const localApi = Platform.OS === 'android' ? 'http://10.0.2.2:4000' : 'http://localhost:4000';

const googleWebClientId = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID ?? '';

export const env = {
  /** The touchstack API (backend/), without a trailing slash. */
  apiUrl: (process.env.EXPO_PUBLIC_API_URL || localApi).replace(/\/$/, ''),
  /** Google "Web application" client ID: the ID tokens the app gets are issued to it, and the API checks for it. */
  googleWebClientId,
  /** Google "iOS" client ID (iOS builds only). */
  googleIosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID ?? '',
  /**
   * Until Google is set up, development builds sign in through the API's
   * development-only endpoint instead. Never in a release build.
   */
  useDevSignIn: isDev && (!googleWebClientId || process.env.EXPO_PUBLIC_DEV_SIGN_IN === 'true'),
  isDev,
} as const;
