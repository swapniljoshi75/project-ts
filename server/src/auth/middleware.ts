import type { RequestHandler } from 'express';
import { HttpError } from '../http/errors.js';
import type { SessionService } from './sessions.js';

declare module 'express-serve-static-core' {
  interface Request {
    auth?: { userId: string; sessionId: string };
  }
}

/** Requires `Authorization: Bearer <token>` with a live session. */
export function requireAuth(sessions: SessionService): RequestHandler {
  return async (req, _res, next) => {
    const header = req.get('authorization') ?? '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : '';
    const auth = token ? await sessions.verify(token) : null;
    if (!auth) return next(new HttpError(401, 'UNAUTHENTICATED', 'Please sign in again.'));
    req.auth = auth;
    next();
  };
}
