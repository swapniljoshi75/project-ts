import type { PhoneNumber, User } from '@/types/user';

/**
 * Authentication data, kept apart from the user's profile (types/user.ts).
 * A session exists from the moment the OTP is verified. Until onboarding is
 * done it has no `userId`.
 */
export type AuthSession = {
  accessToken: string;
  refreshToken: string;
  /** ISO timestamp. */
  expiresAt: string;
  phone: PhoneNumber;
  userId: string | null;
};

/** A one-time code that has been sent and is waiting to be entered. */
export type OtpChallenge = {
  challengeId: string;
  /** "+91 •••••• 3210": the screen never needs the full number. */
  maskedPhone: string;
  /** How the person identified themselves, so "Edit" can take them back to the right field. */
  method: 'mobile' | 'username';
  expiresAt: string;
  resendAvailableAt: string;
};

export type OtpVerification = {
  session: AuthSession;
  /** The existing profile for this number, or null for a new person. */
  user: User | null;
};

/**
 * The passwordless authentication backend. The MVP uses MockAuthService; a
 * real OTP provider implements this same interface, so no screen changes.
 */
export interface AuthService {
  /** Sends a code to a mobile number. */
  requestOtp(phone: PhoneNumber): Promise<OtpChallenge>;
  /** Looks up the mobile number behind a username and sends the code there. */
  requestOtpForUsername(username: string): Promise<OtpChallenge>;
  resendOtp(challengeId: string): Promise<OtpChallenge>;
  /** Checks the code. Throws INVALID_OTP, OTP_EXPIRED or OTP_TOO_MANY_ATTEMPTS. */
  verifyOtp(challengeId: string, code: string): Promise<OtpVerification>;
  /** Links a session to the profile created during onboarding. */
  attachUser(session: AuthSession, userId: string): Promise<AuthSession>;
  /** Ends the session on the server (the mock has nothing to revoke). */
  signOut(session: AuthSession): Promise<void>;
}
