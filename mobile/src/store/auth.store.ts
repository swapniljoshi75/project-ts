import { create } from 'zustand';
import { env } from '@/config/env';
import { authApi, type SignInResult } from '@/features/auth/services/authApi';
import { getGoogleIdToken, signOutOfGoogle } from '@/features/auth/services/googleSignIn';
import { profileApi } from '@/features/profile/services/profileApi';
import { AppError, isAppError } from '@/services/api/errors';
import { SECURE_KEYS, secureStorage } from '@/services/storage/secureStorage';
import type { ProfileInput, User } from '@/types/user';

/**
 * Where the person is. The root layout's route guards read this:
 * - restoring: the splash is checking the saved session;
 * - signedOut: landing page and sign-in only;
 * - needsProfile: signed in with Google, profile not set up yet;
 * - signedIn: the app.
 */
export type AuthStatus = 'restoring' | 'signedOut' | 'needsProfile' | 'signedIn';

type AuthState = {
  status: AuthStatus;
  token: string | null;
  user: User | null;
  restoreSession: () => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  saveProfile: (profile: ProfileInput) => Promise<User>;
  signOut: () => Promise<void>;
};

const statusFor = (user: User): AuthStatus => (user.isProfileComplete ? 'signedIn' : 'needsProfile');

/** The account used by the development sign-in (debug builds without Google set up). */
const DEV_ACCOUNT = { email: 'dev.user@touchstack.dev', firstName: 'Dev', lastName: 'User' };

export const useAuthStore = create<AuthState>((set, get) => ({
  status: 'restoring',
  token: null,
  user: null,

  async restoreSession() {
    const token = await secureStorage.get(SECURE_KEYS.session).catch(() => null);
    if (!token) return set({ status: 'signedOut', token: null, user: null });
    try {
      const user = await profileApi.me(token);
      set({ status: statusFor(user), token, user });
    } catch (error) {
      if (isAppError(error, 'UNAUTHENTICATED')) {
        await secureStorage.remove(SECURE_KEYS.session).catch(() => undefined);
        return set({ status: 'signedOut', token: null, user: null });
      }
      // Offline or the API is down: keep the session rather than signing the person out.
      const cached = await secureStorage.getJSON<User>(SECURE_KEYS.user).catch(() => null);
      set(cached ? { status: statusFor(cached), token, user: cached } : { status: 'signedOut', token: null, user: null });
    }
  },

  async signInWithGoogle() {
    const result: SignInResult = env.useDevSignIn ? await authApi.signInForDevelopment(DEV_ACCOUNT) : await authApi.signInWithGoogle(await getGoogleIdToken());
    await secureStorage.set(SECURE_KEYS.session, result.token);
    await secureStorage.setJSON(SECURE_KEYS.user, result.user);
    set({ status: statusFor(result.user), token: result.token, user: result.user });
  },

  async saveProfile(profile) {
    const { token } = get();
    if (!token) throw new AppError('UNAUTHENTICATED');
    try {
      const user = await profileApi.save(token, profile);
      await secureStorage.setJSON(SECURE_KEYS.user, user);
      set({ status: statusFor(user), user });
      return user;
    } catch (error) {
      if (isAppError(error, 'UNAUTHENTICATED')) await get().signOut();
      throw error;
    }
  },

  async signOut() {
    const { token } = get();
    // The session ends on this device even if the API can't be reached; the account and profile stay.
    if (token) await authApi.signOut(token).catch(() => undefined);
    await signOutOfGoogle();
    await secureStorage.remove(SECURE_KEYS.session).catch(() => undefined);
    await secureStorage.remove(SECURE_KEYS.user).catch(() => undefined);
    set({ status: 'signedOut', token: null, user: null });
  },
}));
