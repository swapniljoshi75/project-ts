import cors from 'cors';
import express, { Router } from 'express';
import helmet from 'helmet';
import { z } from 'zod';
import { createGoogleVerifier, type GoogleVerifier } from './auth/google.js';
import { requireAuth } from './auth/middleware.js';
import { SessionService } from './auth/sessions.js';
import type { Config } from './config.js';
import type { Db } from './db/pool.js';
import { HttpError, errorHandler, notFound } from './http/errors.js';
import { UserRepository } from './users/repository.js';
import { normalizeUsername, profileSchema, usernameProblem, usernameQuerySchema } from './users/validation.js';

export type AppDeps = { config: Config; db: Db; verifyGoogle?: GoogleVerifier };

/**
 * The HTTP API (all under /v1):
 *   POST /auth/google              sign in with a Google ID token
 *   POST /auth/dev                 development-only sign in (no Google)
 *   POST /auth/logout              end this session (the user is kept)
 *   GET  /me                       the signed-in user
 *   PUT  /me/profile               finish or edit the profile
 *   GET  /usernames/availability   is a username free?
 */
export function createApp({ config, db, verifyGoogle = createGoogleVerifier(config.googleClientIds) }: AppDeps) {
  const users = new UserRepository(db);
  const sessions = new SessionService(db, config.jwtSecret, config.sessionTtlDays);
  const auth = requireAuth(sessions);

  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use(helmet());
  app.use(cors({ origin: config.corsOrigins.length ? config.corsOrigins : false }));
  app.use(express.json({ limit: '32kb' }));

  app.get('/health', async (_req, res) => {
    await db.query('select 1');
    res.json({ ok: true });
  });

  const v1 = Router();

  const startSession = async (identity: Parameters<UserRepository['signIn']>[0], userAgent?: string) => {
    const { user, isNew } = await users.signIn(identity);
    const token = await sessions.create(user.id, userAgent);
    return { token, user, isNew };
  };

  v1.post('/auth/google', async (req, res) => {
    const { idToken } = z.object({ idToken: z.string().min(1, 'Missing Google token.') }).parse(req.body);
    const identity = await verifyGoogle(idToken);
    if (!identity) throw new HttpError(401, 'INVALID_GOOGLE_TOKEN', 'Google sign-in could not be verified. Please try again.');
    res.json(await startSession(identity, req.get('user-agent')));
  });

  v1.post('/auth/dev', async (req, res) => {
    if (!config.allowDevSignIn) throw new HttpError(403, 'DEV_SIGN_IN_DISABLED', 'Development sign-in is turned off.');
    const body = z
      .object({
        email: z.email().transform((email) => email.toLowerCase()),
        firstName: z.string().trim().max(50).optional(),
        lastName: z.string().trim().max(50).optional(),
      })
      .parse(req.body);
    res.json(
      await startSession(
        { provider: 'dev', providerUserId: body.email, email: body.email, firstName: body.firstName || null, lastName: body.lastName || null, avatarUrl: null },
        req.get('user-agent'),
      ),
    );
  });

  v1.post('/auth/logout', auth, async (req, res) => {
    await sessions.revoke(req.auth!.sessionId);
    res.status(204).end();
  });

  v1.get('/me', auth, async (req, res) => {
    const user = await users.findById(req.auth!.userId);
    if (!user) throw new HttpError(401, 'UNAUTHENTICATED', 'Please sign in again.');
    res.json({ user });
  });

  v1.put('/me/profile', auth, async (req, res) => {
    const input = profileSchema.parse(req.body);
    res.json({ user: await users.saveProfile(req.auth!.userId, input) });
  });

  v1.get('/usernames/availability', auth, async (req, res) => {
    const username = normalizeUsername(usernameQuerySchema.parse(req.query).username);
    const problem = usernameProblem(username);
    if (problem) return void res.json({ username, available: false, reason: problem });
    const available = await users.isUsernameAvailable(username, req.auth!.userId);
    res.json({ username, available, reason: available ? null : 'That username is taken.' });
  });

  app.use('/v1', v1);
  app.use(notFound);
  app.use(errorHandler);
  return app;
}
