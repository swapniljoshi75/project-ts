import { create } from 'zustand';
import { authService, sessionService } from '@/features/auth/services';
import type { AuthSession, OtpChallenge } from '@/features/auth/types';
import { AppError, isAppError } from '@/services/api/errors';
import { userRepository } from '@/services/repositories';
import type { Gender, PhoneNumber } from '@/types/user';
import { useOnboardingStore } from './onboarding.store';
import { useUserStore } from './user.store';

/**
 * Where the person is in the app's life cycle. The root layout's navigation
 * guards read this:
 * - restoring: the splash screen is checking for a saved session;
 * - signedOut: landing, login and OTP only;
 * - onboarding: OTP verified, profile not created yet;
 * - signedIn: the main app.
 */
export type AuthStatus = 'restoring' | 'signedOut' | 'onboarding' | 'signedIn';

/** What the person typed last, so "Edit number" can bring it back. */
export type LoginIdentifier = { method: 'mobile'; phone: PhoneNumber } | { method: 'username'; username: string };

type CompleteProfileInput = { username: string; gender: Gender; dateOfBirth: string };

type AuthState = {
  status: AuthStatus;
  session: AuthSession | null;
  challenge: OtpChallenge | null;
  lastIdentifier: LoginIdentifier | null;
  restoreSession: () => Promise<void>;
  requestOtpForPhone: (phone: PhoneNumber) => Promise<OtpChallenge>;
  requestOtpForUsername: (username: string) => Promise<OtpChallenge>;
  resendOtp: () => Promise<OtpChallenge>;
  /**
   * Checks the code. `beforeCommit` runs after a successful check and before
   * navigation moves on, so the screen can show its success state.
   */
  verifyOtp: (code: string, options?: { beforeCommit?: () => Promise<void> }) => Promise<'signedIn' | 'onboarding'>;
  completeOnboarding: (profile: CompleteProfileInput) => Promise<void>;
  signOut: () => Promise<void>;
};

export const useAuthStore = create<AuthState>((set, get) => ({
  status: 'restoring',
  session: null,
  challenge: null,
  lastIdentifier: null,

  async restoreSession() {
    set({ status: 'restoring' });
    try {
      const session = await sessionService.restore();
      if (!session) {
        set({ status: 'signedOut', session: null });
        return;
      }
      if (!session.userId) {
        // OTP was verified but onboarding wasn't finished: carry on with it.
        set({ status: 'onboarding', session });
        return;
      }
      const user = await userRepository.findById(session.userId);
      if (!user) {
        await sessionService.clear();
        set({ status: 'signedOut', session: null });
        return;
      }
      useUserStore.getState().setUser(user);
      set({ status: 'signedIn', session });
    } catch {
      // A broken saved session must never lock the person out of the app.
      await sessionService.clear().catch(() => undefined);
      set({ status: 'signedOut', session: null });
    }
  },

  async requestOtpForPhone(phone) {
    const challenge = await authService.requestOtp(phone);
    set({ challenge, lastIdentifier: { method: 'mobile', phone } });
    return challenge;
  },

  async requestOtpForUsername(username) {
    const challenge = await authService.requestOtpForUsername(username);
    set({ challenge, lastIdentifier: { method: 'username', username } });
    return challenge;
  },

  async resendOtp() {
    const current = get().challenge;
    if (!current) throw new AppError('OTP_EXPIRED');
    const challenge = await authService.resendOtp(current.challengeId);
    set({ challenge });
    return challenge;
  },

  async verifyOtp(code, options) {
    const challenge = get().challenge;
    if (!challenge) throw new AppError('OTP_EXPIRED');
    const { session, user } = await authService.verifyOtp(challenge.challengeId, code);
    await sessionService.save(session);
    await options?.beforeCommit?.();
    if (user) {
      useUserStore.getState().setUser(user);
      set({ status: 'signedIn', session, challenge: null, lastIdentifier: null });
      return 'signedIn';
    }
    useOnboardingStore.getState().reset();
    set({ status: 'onboarding', session, challenge: null, lastIdentifier: null });
    return 'onboarding';
  },

  async completeOnboarding(profile) {
    const session = get().session;
    if (!session) throw new AppError('NOT_AUTHENTICATED');
    let user;
    try {
      user = await userRepository.create({ ...session.phone, ...profile });
    } catch (error) {
      // Someone finished onboarding for this number in the meantime: sign in
      // to that profile instead of creating a duplicate.
      if (!isAppError(error, 'MOBILE_TAKEN')) throw error;
      user = await userRepository.findByPhone(session.phone);
      if (!user) throw error;
    }
    const linked = await authService.attachUser(session, user.id);
    await sessionService.save(linked);
    useUserStore.getState().setUser(user);
    useOnboardingStore.getState().reset();
    set({ status: 'signedIn', session: linked });
  },

  async signOut() {
    const session = get().session;
    if (session) await authService.signOut(session).catch(() => undefined);
    // Only the session goes: the profile stays in the database for next time.
    await sessionService.clear();
    useUserStore.getState().setUser(null);
    useOnboardingStore.getState().reset();
    set({ status: 'signedOut', session: null, challenge: null, lastIdentifier: null });
  },
}));
