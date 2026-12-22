import { create } from 'zustand';
import { env } from '@/config/env';
import { authApi, type SignInResult } from '@/features/auth/services/authApi';
import { getGoogleTokens, signOutOfGoogle } from '@/features/auth/services/googleSignIn';
import { profileApi } from '@/features/profile/services/profileApi';
import { AppError, isAppError } from '@/services/api/errors';
import { SECURE_KEYS, secureStorage } from '@/services/storage/secureStorage';
import type { DetailsInput, ProfileInput, User } from '@/types/user';

/**
 * Where the person is. The root layout's route guards read this:
 * - restoring: the splash is checking the saved session;
 * - signedOut: the landing page (with Google sign-in) only;
 * - needsDetails: signed in, checking the name, date of birth and gender from Google;
 * - needsUsername: picking a username;
 * - signedIn: the app.
 */
export type AuthStatus = 'restoring' | 'signedOut' | 'needsDetails' | 'needsUsername' | 'signedIn';

type AuthState = {
  status: AuthStatus;
  token: string | null;
  user: User | null;
  restoreSession: () => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  saveDetails: (details: DetailsInput) => Promise<User>;
  saveUsername: (username: string) => Promise<User>;
  saveProfile: (profile: ProfileInput) => Promise<User>;
  /** Back from the username step to the details step (nothing is lost). */
  editDetails: () => void;
  signOut: () => Promise<void>;
};

export const statusFor = (user: User): AuthStatus =>
  user.isProfileComplete ? 'signedIn' : user.detailsConfirmed ? 'needsUsername' : 'needsDetails';

/** The account used by the development sign-in (debug builds without Google set up), with a pretend Google birthday and gender. */
const DEV_ACCOUNT = { email: 'dev.user@touchstack.dev', firstName: 'Dev', lastName: 'User', dateOfBirth: '1995-04-12', gender: 'male' };

export const useAuthStore = create<AuthState>((set, get) => {
  /** Saves a change to the profile; a rejected session signs the person out. */
  const save = async (request: (token: string) => Promise<User>) => {
    const { token } = get();
    if (!token) throw new AppError('UNAUTHENTICATED');
    try {
      const user = await request(token);
      await secureStorage.setJSON(SECURE_KEYS.user, user);
      set({ status: statusFor(user), user });
      return user;
    } catch (error) {
      if (isAppError(error, 'UNAUTHENTICATED')) await get().signOut();
      throw error;
    }
  };

  return {
    status: 'restoring',
    token: null,
    user: null,

    async restoreSession() {
      const token = await secureStorage.get(SECURE_KEYS.session).catch(() => null);
      if (!token) return set({ status: 'signedOut', token: null, user: null });
      try {
        const user = await profileApi.me(token);
        await secureStorage.setJSON(SECURE_KEYS.user, user);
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
      const result: SignInResult = env.useDevSignIn
        ? await authApi.signInForDevelopment(DEV_ACCOUNT)
        : await authApi.signInWithGoogle(await getGoogleTokens());
      await secureStorage.set(SECURE_KEYS.session, result.token);
      await secureStorage.setJSON(SECURE_KEYS.user, result.user);
      set({ status: statusFor(result.user), token: result.token, user: result.user });
    },

    saveDetails: (details) => save((token) => profileApi.saveDetails(token, details)),
    saveUsername: (username) => save((token) => profileApi.saveUsername(token, username)),
    saveProfile: (profile) => save((token) => profileApi.save(token, profile)),

    editDetails() {
      if (get().status === 'needsUsername') set({ status: 'needsDetails' });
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
  };
});
