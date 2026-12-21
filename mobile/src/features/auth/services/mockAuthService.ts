import { OTP_MAX_ATTEMPTS, OTP_RESEND_SECONDS, OTP_TTL_SECONDS, SESSION_TTL_DAYS } from '@/constants/app';
import { AppError } from '@/services/api/errors';
import { simulateLatency } from '@/services/api/latency';
import type { UserRepository } from '@/services/repositories/userRepository';
import type { PhoneNumber } from '@/types/user';
import { createId, createToken } from '@/utils/id';
import { maskPhone } from '@/utils/phone';
import { normalizeUsername } from '@/utils/username';
import { validateMobileNumber, validateOtp, validateUsername } from '@/validation/schemas';
import type { AuthService, AuthSession, OtpChallenge } from '../types';

/**
 * ⚠️ DEVELOPMENT ONLY ⚠️
 * The mock backend sends no SMS: every code it "sends" is 123456.
 * Replace MockAuthService with a real OTP provider (see services/index.ts)
 * before any production release.
 */
export const DEV_OTP = '123456';

type PendingChallenge = {
  phone: PhoneNumber;
  method: OtpChallenge['method'];
  expiresAt: number;
  resendAvailableAt: number;
  attempts: number;
};

/**
 * A stand-in for the real authentication API. Challenges live only in memory
 * for the life of the app process: no code or secret is ever written to
 * storage.
 */
export class MockAuthService implements AuthService {
  private readonly challenges = new Map<string, PendingChallenge>();

  constructor(
    private readonly users: UserRepository,
    private readonly options: { latency?: number; now?: () => number } = {},
  ) {}

  private now() {
    return this.options.now?.() ?? Date.now();
  }

  private wait() {
    return simulateLatency(this.options.latency);
  }

  private issue(phone: PhoneNumber, method: OtpChallenge['method']): OtpChallenge {
    const now = this.now();
    const challengeId = createId();
    const pending: PendingChallenge = {
      phone,
      method,
      expiresAt: now + OTP_TTL_SECONDS * 1000,
      resendAvailableAt: now + OTP_RESEND_SECONDS * 1000,
      attempts: 0,
    };
    this.challenges.set(challengeId, pending);
    return {
      challengeId,
      method,
      maskedPhone: maskPhone(phone),
      expiresAt: new Date(pending.expiresAt).toISOString(),
      resendAvailableAt: new Date(pending.resendAvailableAt).toISOString(),
    };
  }

  async requestOtp(phone: PhoneNumber) {
    const invalid = validateMobileNumber(phone.mobileNumber, phone.countryCode);
    if (invalid) throw new AppError('INVALID_INPUT', invalid);
    await this.wait();
    return this.issue(phone, 'mobile');
  }

  async requestOtpForUsername(username: string) {
    const normalized = normalizeUsername(username);
    const invalid = validateUsername(normalized);
    if (invalid) throw new AppError('INVALID_INPUT', invalid);
    const user = await this.users.findByUsername(normalized);
    if (!user) throw new AppError('USER_NOT_FOUND');
    return this.issue({ countryCode: user.countryCode, mobileNumber: user.mobileNumber }, 'username');
  }

  async resendOtp(challengeId: string) {
    const pending = this.challenges.get(challengeId);
    if (!pending) throw new AppError('OTP_EXPIRED');
    if (this.now() < pending.resendAvailableAt) throw new AppError('OTP_RESEND_TOO_SOON');
    await this.wait();
    this.challenges.delete(challengeId);
    return this.issue(pending.phone, pending.method);
  }

  async verifyOtp(challengeId: string, code: string) {
    const invalid = validateOtp(code);
    if (invalid) throw new AppError('INVALID_INPUT', invalid);
    await this.wait();
    const pending = this.challenges.get(challengeId);
    if (!pending) throw new AppError('OTP_EXPIRED');
    if (this.now() > pending.expiresAt) {
      this.challenges.delete(challengeId);
      throw new AppError('OTP_EXPIRED');
    }
    if (pending.attempts >= OTP_MAX_ATTEMPTS) throw new AppError('OTP_TOO_MANY_ATTEMPTS');
    if (code !== DEV_OTP) {
      pending.attempts += 1;
      if (pending.attempts >= OTP_MAX_ATTEMPTS) throw new AppError('OTP_TOO_MANY_ATTEMPTS');
      const left = OTP_MAX_ATTEMPTS - pending.attempts;
      throw new AppError('INVALID_OTP', `That code isn’t right. ${left} ${left === 1 ? 'try' : 'tries'} left.`);
    }

    this.challenges.delete(challengeId);
    const existing = await this.users.findByPhone(pending.phone);
    const user = existing ? await this.users.recordLogin(existing.id) : null;
    const session: AuthSession = {
      accessToken: `mock_at_${createToken()}`,
      refreshToken: `mock_rt_${createToken()}`,
      expiresAt: new Date(this.now() + SESSION_TTL_DAYS * 86_400_000).toISOString(),
      phone: pending.phone,
      userId: user?.id ?? null,
    };
    return { session, user };
  }

  async attachUser(session: AuthSession, userId: string) {
    await this.wait();
    return { ...session, userId };
  }

  async signOut() {
    await this.wait();
  }
}
