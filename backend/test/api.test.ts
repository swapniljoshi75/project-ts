import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, it } from 'node:test';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { loadConfig } from '../src/config.js';
import { migrate } from '../src/db/migrate.js';
import { createPool } from '../src/db/pool.js';
import type { Identity } from '../src/users/repository.js';

// Runs against DATABASE_URL from .env.test (a throwaway database: tables are emptied).
const config = loadConfig();
const db = createPool(config.databaseUrl);

// Stand-in for Google: "good:<sub>:<email>" is a valid token, anything else is not.
const verifyGoogle = async (token: string): Promise<Identity | null> => {
  const [kind, sub, email] = token.split(':');
  if (kind !== 'good' || !sub) return null;
  return { provider: 'google', providerUserId: sub, email: email ?? null, firstName: 'Asha', lastName: 'Rao', avatarUrl: null };
};
// Stand-in for the People API: the access token "shares" a birthday and gender.
const googleExtras = async (accessToken: string) =>
  accessToken === 'people-ok' ? { dateOfBirth: '1994-08-15', gender: 'male' as const } : { dateOfBirth: null, gender: null };
const app = createApp({ config, db, verifyGoogle, googleExtras });

const profile = { username: 'Asha_Rao', firstName: 'Asha', lastName: 'Rao', dateOfBirth: '1995-04-12', gender: 'female' };

async function signIn(token = 'good:g-1:asha@gmail.com') {
  const res = await request(app).post('/v1/auth/google').send({ idToken: token }).expect(200);
  return res.body as { token: string; user: { id: string; isProfileComplete: boolean; firstName: string | null }; isNew: boolean };
}
const bearer = (token: string) => ({ Authorization: `Bearer ${token}` });

before(async () => {
  await migrate(db, () => undefined);
});
beforeEach(async () => {
  await db.query('truncate sessions, auth_identities, users cascade');
});
after(async () => {
  await db.end();
});

describe('Google sign-in', () => {
  it('creates a user with the Google name, profile not yet complete', async () => {
    const body = await signIn();
    assert.equal(body.isNew, true);
    assert.equal(body.user.firstName, 'Asha');
    assert.equal(body.user.isProfileComplete, false);
  });

  it('rejects a token Google does not vouch for', async () => {
    const res = await request(app).post('/v1/auth/google').send({ idToken: 'forged' }).expect(401);
    assert.equal(res.body.error.code, 'INVALID_GOOGLE_TOKEN');
  });

  it('returns the same user on the next sign-in, without a duplicate', async () => {
    const first = await signIn();
    const second = await signIn();
    assert.equal(second.isNew, false);
    assert.equal(second.user.id, first.user.id);
    const { rows } = await db.query('select count(*)::int as n from users');
    assert.equal(rows[0].n, 1);
  });
});

describe('profile', () => {
  it('finishes the profile and returns it from /me', async () => {
    const { token } = await signIn();
    const saved = await request(app).put('/v1/me/profile').set(bearer(token)).send(profile).expect(200);
    assert.equal(saved.body.user.username, 'asha_rao');
    assert.equal(saved.body.user.isProfileComplete, true);
    const me = await request(app).get('/v1/me').set(bearer(token)).expect(200);
    assert.equal(me.body.user.dateOfBirth, '1995-04-12');
  });

  it('refuses a username someone else has, whatever its case', async () => {
    const a = await signIn('good:g-1:a@gmail.com');
    await request(app).put('/v1/me/profile').set(bearer(a.token)).send(profile).expect(200);
    const b = await signIn('good:g-2:b@gmail.com');
    const res = await request(app).put('/v1/me/profile').set(bearer(b.token)).send({ ...profile, username: 'ASHA_RAO' }).expect(409);
    assert.equal(res.body.error.code, 'USERNAME_TAKEN');
  });

  it('reports username availability, counting your own as available', async () => {
    const a = await signIn('good:g-1:a@gmail.com');
    await request(app).put('/v1/me/profile').set(bearer(a.token)).send(profile).expect(200);
    const b = await signIn('good:g-2:b@gmail.com');
    const taken = await request(app).get('/v1/usernames/availability').query({ username: 'asha_rao' }).set(bearer(b.token)).expect(200);
    assert.equal(taken.body.available, false);
    const mine = await request(app).get('/v1/usernames/availability').query({ username: 'asha_rao' }).set(bearer(a.token)).expect(200);
    assert.equal(mine.body.available, true);
    const bad = await request(app).get('/v1/usernames/availability').query({ username: 'a b' }).set(bearer(b.token)).expect(200);
    assert.equal(bad.body.available, false);
  });

  it('validates every field', async () => {
    const { token } = await signIn();
    const res = await request(app)
      .put('/v1/me/profile')
      .set(bearer(token))
      .send({ username: '.bad.', firstName: '', lastName: 'Rao', dateOfBirth: '2999-01-01', gender: 'robot' })
      .expect(400);
    assert.deepEqual(Object.keys(res.body.error.fields).sort(), ['dateOfBirth', 'firstName', 'gender', 'username']);
  });

  it('rejects people under 13', async () => {
    const { token } = await signIn();
    const year = new Date().getUTCFullYear() - 10;
    const res = await request(app).put('/v1/me/profile').set(bearer(token)).send({ ...profile, dateOfBirth: `${year}-01-01` }).expect(400);
    assert.match(res.body.error.fields.dateOfBirth, /13/);
  });
});

describe('two-step sign-up', () => {
  const details = { firstName: 'Asha', lastName: 'Rao', dateOfBirth: '1995-04-12', gender: 'female' };

  it('pre-fills birthday and gender that Google shares', async () => {
    const res = await request(app).post('/v1/auth/google').send({ idToken: 'good:g-1:a@gmail.com', accessToken: 'people-ok' }).expect(200);
    assert.equal(res.body.user.dateOfBirth, '1994-08-15');
    assert.equal(res.body.user.gender, 'male');
    assert.equal(res.body.user.detailsConfirmed, false);
  });

  it('confirms details, then the username finishes sign-up', async () => {
    const { token } = await signIn();
    const step1 = await request(app).put('/v1/me/details').set(bearer(token)).send(details).expect(200);
    assert.equal(step1.body.user.detailsConfirmed, true);
    assert.equal(step1.body.user.isProfileComplete, false);
    const step2 = await request(app).put('/v1/me/username').set(bearer(token)).send({ username: 'asha_rao' }).expect(200);
    assert.equal(step2.body.user.isProfileComplete, true);
  });

  it('suggests free usernames from the name', async () => {
    const a = await signIn('good:g-1:a@gmail.com');
    await request(app).put('/v1/me/details').set(bearer(a.token)).send(details).expect(200);
    await request(app).put('/v1/me/username').set(bearer(a.token)).send({ username: 'asha_rao' }).expect(200);
    const b = await signIn('good:g-2:b@gmail.com');
    await request(app).put('/v1/me/details').set(bearer(b.token)).send(details).expect(200);
    const res = await request(app).get('/v1/usernames/suggestions').set(bearer(b.token)).expect(200);
    assert.equal(res.body.suggestions.length, 5);
    assert.ok(!res.body.suggestions.includes('asha_rao'), 'taken name is not suggested');
    assert.equal(res.body.suggestions[0], 'asharao');
  });
});

describe('sessions', () => {
  it('needs a valid token', async () => {
    await request(app).get('/v1/me').expect(401);
    await request(app).get('/v1/me').set(bearer('nonsense')).expect(401);
  });

  it('logout ends the session but keeps the user and profile', async () => {
    const first = await signIn();
    await request(app).put('/v1/me/profile').set(bearer(first.token)).send(profile).expect(200);
    await request(app).post('/v1/auth/logout').set(bearer(first.token)).expect(204);
    await request(app).get('/v1/me').set(bearer(first.token)).expect(401);
    const again = await signIn();
    assert.equal(again.user.id, first.user.id);
    assert.equal(again.user.isProfileComplete, true);
  });
});

describe('development sign-in', () => {
  it('works when allowed, and links to the same user every time', async () => {
    const a = await request(app).post('/v1/auth/dev').send({ email: 'Dev@Example.com', firstName: 'Dev' }).expect(200);
    const b = await request(app).post('/v1/auth/dev').send({ email: 'dev@example.com' }).expect(200);
    assert.equal(a.body.user.id, b.body.user.id);
  });

  it('is refused when turned off', async () => {
    const locked = createApp({ config: { ...config, allowDevSignIn: false }, db, verifyGoogle });
    const res = await request(locked).post('/v1/auth/dev').send({ email: 'dev@example.com' }).expect(403);
    assert.equal(res.body.error.code, 'DEV_SIGN_IN_DISABLED');
  });
});
