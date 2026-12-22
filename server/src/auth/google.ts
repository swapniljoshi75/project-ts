import { OAuth2Client } from 'google-auth-library';
import type { Identity } from '../users/repository.js';

export type GoogleVerifier = (idToken: string) => Promise<Identity | null>;

/**
 * Checks a Google ID token (signature, expiry, issuer, and that it was issued
 * to one of our client IDs) and returns who it belongs to, or null.
 */
export function createGoogleVerifier(clientIds: string[]): GoogleVerifier {
  const client = new OAuth2Client();
  return async (idToken) => {
    if (clientIds.length === 0) return null;
    try {
      const ticket = await client.verifyIdToken({ idToken, audience: clientIds });
      const payload = ticket.getPayload();
      if (!payload?.sub) return null;
      return {
        provider: 'google',
        providerUserId: payload.sub,
        // Only trust an email Google has verified.
        email: payload.email && payload.email_verified ? payload.email.toLowerCase() : null,
        firstName: payload.given_name?.slice(0, 50) ?? null,
        lastName: payload.family_name?.slice(0, 50) ?? null,
        avatarUrl: payload.picture ?? null,
      };
    } catch {
      return null;
    }
  };
}
