import { SignJWT, jwtVerify } from 'jose';
import type { Db } from '../db/pool.js';

/**
 * Sessions: a row in `sessions` plus a signed token the app keeps in secure
 * storage. The token names the session, so logging out (revoking the row)
 * ends it even before the token expires.
 */
export class SessionService {
  private readonly key: Uint8Array;

  constructor(
    private readonly db: Db,
    secret: string,
    private readonly ttlDays: number,
  ) {
    this.key = new TextEncoder().encode(secret);
  }

  async create(userId: string, userAgent?: string): Promise<string> {
    const { rows } = await this.db.query<{ id: string; expires_at: Date }>(
      `insert into sessions (user_id, expires_at, user_agent) values ($1, now() + make_interval(days => $2), $3) returning id, expires_at`,
      [userId, this.ttlDays, userAgent?.slice(0, 300) ?? null],
    );
    const session = rows[0]!;
    return new SignJWT({ sid: session.id })
      .setProtectedHeader({ alg: 'HS256' })
      .setSubject(userId)
      .setIssuedAt()
      .setExpirationTime(Math.floor(session.expires_at.getTime() / 1000))
      .sign(this.key);
  }

  /** The user and session behind a token, or null if it is invalid, expired or revoked. */
  async verify(token: string): Promise<{ userId: string; sessionId: string } | null> {
    try {
      const { payload } = await jwtVerify(token, this.key, { algorithms: ['HS256'] });
      const sessionId = typeof payload.sid === 'string' ? payload.sid : null;
      if (!sessionId || !payload.sub) return null;
      const { rows } = await this.db.query<{ user_id: string }>(
        'select user_id from sessions where id = $1 and revoked_at is null and expires_at > now()',
        [sessionId],
      );
      return rows[0]?.user_id === payload.sub ? { userId: payload.sub, sessionId } : null;
    } catch {
      return null;
    }
  }

  async revoke(sessionId: string): Promise<void> {
    await this.db.query('update sessions set revoked_at = now() where id = $1 and revoked_at is null', [sessionId]);
  }
}
