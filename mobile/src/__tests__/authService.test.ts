import AsyncStorage from '@react-native-async-storage/async-storage';
import { DEV_OTP, MockAuthService } from '@/features/auth/services/mockAuthService';
import { MockTable } from '@/services/database/mockDatabase';
import { MockUserRepository } from '@/services/repositories/mockUserRepository';
import type { User } from '@/types/user';

const phone = { countryCode: 'IN', mobileNumber: '9876543210' };

function setup() {
  let now = Date.parse('2026-12-21T10:00:00Z');
  const users = new MockUserRepository(new MockTable<User>('test:auth-users'), 0);
  const auth = new MockAuthService(users, { latency: 0, now: () => now });
  return { users, auth, advance: (ms: number) => (now += ms) };
}

beforeEach(async () => {
  await AsyncStorage.clear();
});

describe('MockAuthService', () => {
  it('uses the fixed development OTP', () => {
    expect(DEV_OTP).toBe('123456');
  });

  it('rejects a wrong code and accepts the right one', async () => {
    const { auth } = setup();
    const challenge = await auth.requestOtp(phone);
    expect(challenge.maskedPhone).toBe('+91 •••••• 3210');
    await expect(auth.verifyOtp(challenge.challengeId, '111111')).rejects.toMatchObject({ code: 'INVALID_OTP' });
    const result = await auth.verifyOtp(challenge.challengeId, '123456');
    expect(result.user).toBeNull(); // a new person: onboarding comes next
    expect(result.session).toMatchObject({ phone, userId: null });
  });

  it('does not expose the code or the full number in the challenge', async () => {
    const { auth } = setup();
    const challenge = await auth.requestOtp(phone);
    expect(JSON.stringify(challenge)).not.toContain('123456');
    expect(JSON.stringify(challenge)).not.toContain('9876543210');
  });

  it('locks a code after too many wrong attempts', async () => {
    const { auth } = setup();
    const { challengeId } = await auth.requestOtp(phone);
    for (let i = 0; i < 4; i++) await expect(auth.verifyOtp(challengeId, '000000')).rejects.toMatchObject({ code: 'INVALID_OTP' });
    await expect(auth.verifyOtp(challengeId, '000000')).rejects.toMatchObject({ code: 'OTP_TOO_MANY_ATTEMPTS' });
    await expect(auth.verifyOtp(challengeId, '123456')).rejects.toMatchObject({ code: 'OTP_TOO_MANY_ATTEMPTS' });
  });

  it('expires codes', async () => {
    const { auth, advance } = setup();
    const { challengeId } = await auth.requestOtp(phone);
    advance(6 * 60 * 1000);
    await expect(auth.verifyOtp(challengeId, '123456')).rejects.toMatchObject({ code: 'OTP_EXPIRED' });
  });

  it('logs an existing user straight in', async () => {
    const { auth, users } = setup();
    const existing = await users.create({ ...phone, username: 'swapnil', gender: 'male', dateOfBirth: '1995-06-14' });
    const { challengeId } = await auth.requestOtp(phone);
    const { user, session } = await auth.verifyOtp(challengeId, '123456');
    expect(user?.id).toBe(existing.id);
    expect(session.userId).toBe(existing.id);
  });

  it('resolves a username to its mobile number before sending the code', async () => {
    const { auth, users } = setup();
    const existing = await users.create({ ...phone, username: 'swapnil', gender: 'male', dateOfBirth: '1995-06-14' });
    const challenge = await auth.requestOtpForUsername('@Swapnil');
    expect(challenge.method).toBe('username');
    expect(challenge.maskedPhone).toBe('+91 •••••• 3210');
    const { user } = await auth.verifyOtp(challenge.challengeId, '123456');
    expect(user?.id).toBe(existing.id);
    await expect(auth.requestOtpForUsername('nobody')).rejects.toMatchObject({ code: 'USER_NOT_FOUND' });
  });

  it('waits before allowing a resend', async () => {
    const { auth, advance } = setup();
    const first = await auth.requestOtp(phone);
    await expect(auth.resendOtp(first.challengeId)).rejects.toMatchObject({ code: 'OTP_RESEND_TOO_SOON' });
    advance(31_000);
    const second = await auth.resendOtp(first.challengeId);
    expect(second.challengeId).not.toBe(first.challengeId);
  });
});
