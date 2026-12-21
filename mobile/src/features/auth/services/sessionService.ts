import { SECURE_KEYS, secureStorage } from '@/services/storage/secureStorage';
import type { AuthSession } from '../types';

function isSession(value: unknown): value is AuthSession {
  const s = value as AuthSession | null;
  return (
    !!s &&
    typeof s.accessToken === 'string' &&
    typeof s.refreshToken === 'string' &&
    typeof s.expiresAt === 'string' &&
    !!s.phone &&
    typeof s.phone.mobileNumber === 'string' &&
    typeof s.phone.countryCode === 'string'
  );
}

/** Keeps the signed-in session in the device's secure store (Keychain / Keystore). */
export const sessionService = {
  async save(session: AuthSession): Promise<void> {
    await secureStorage.setJSON(SECURE_KEYS.session, session);
  },

  /** The saved session, or null if there is none, it is unreadable or it has expired. */
  async restore(now: number = Date.now()): Promise<AuthSession | null> {
    const saved = await secureStorage.getJSON<unknown>(SECURE_KEYS.session);
    if (!isSession(saved)) {
      if (saved !== null) await this.clear();
      return null;
    }
    if (Date.parse(saved.expiresAt) <= now) {
      await this.clear();
      return null;
    }
    return saved;
  },

  async clear(): Promise<void> {
    await secureStorage.remove(SECURE_KEYS.session);
  },
};
