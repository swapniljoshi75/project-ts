import { env } from '@/config/env';
import { AppError } from '@/services/api/errors';

type GoogleModule = typeof import('@react-native-google-signin/google-signin');

let google: GoogleModule | null | undefined;
let configured = false;

/**
 * The native Google Sign-In module. It is loaded lazily: it exists only in a
 * development or release build (`npx expo run:android`), not in Expo Go.
 */
function loadGoogle(): GoogleModule | null {
  if (google !== undefined) return google;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    google = require('@react-native-google-signin/google-signin') as GoogleModule;
  } catch {
    google = null;
  }
  return google;
}

function ready(): GoogleModule {
  const module = loadGoogle();
  if (!module) throw new AppError('GOOGLE_UNAVAILABLE');
  if (!configured) {
    module.GoogleSignin.configure({
      webClientId: env.googleWebClientId,
      iosClientId: env.googleIosClientId || undefined,
      // Birthday and gender, when the person has shared them with Google, pre-fill sign-up.
      // (Sensitive scopes: Google shows an "unverified app" notice until the app passes its review.)
      scopes: ['profile', 'email', 'https://www.googleapis.com/auth/user.birthday.read', 'https://www.googleapis.com/auth/user.gender.read'],
    });
    configured = true;
  }
  return module;
}

/**
 * Opens Google's account picker and returns an ID token for the API to verify,
 * plus an access token for reading birthday and gender. Throws
 * SIGN_IN_CANCELLED if the person closes it.
 */
export async function getGoogleTokens(): Promise<{ idToken: string; accessToken?: string }> {
  const { GoogleSignin, isSuccessResponse, isErrorWithCode, statusCodes } = ready();
  try {
    await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
    const response = await GoogleSignin.signIn();
    if (!isSuccessResponse(response)) throw new AppError('SIGN_IN_CANCELLED');
    const idToken = response.data.idToken;
    if (!idToken) throw new AppError('INVALID_GOOGLE_TOKEN');
    const accessToken = await GoogleSignin.getTokens()
      .then((tokens) => tokens.accessToken)
      .catch(() => undefined);
    return { idToken, accessToken };
  } catch (error) {
    if (error instanceof AppError) throw error;
    if (isErrorWithCode(error)) {
      if (error.code === statusCodes.SIGN_IN_CANCELLED || error.code === statusCodes.IN_PROGRESS) throw new AppError('SIGN_IN_CANCELLED');
      if (error.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) throw new AppError('GOOGLE_UNAVAILABLE', 'Please update Google Play services and try again.');
    }
    // Development builds name the cause, e.g. DEVELOPER_ERROR (code 10) when the
    // Android OAuth client's package name or SHA-1 doesn't match this build.
    if (__DEV__) console.warn('Google sign-in failed', error);
    const code = __DEV__ && isErrorWithCode(error) ? ` (${error.code})` : '';
    throw new AppError('UNKNOWN', `Google sign-in failed. Please try again.${code}`, { cause: error });
  }
}

/** Forgets the Google account choice, so the next sign-in shows the account picker again. */
export async function signOutOfGoogle(): Promise<void> {
  if (env.useDevSignIn) return;
  const module = loadGoogle();
  await module?.GoogleSignin.signOut().catch(() => undefined);
}
