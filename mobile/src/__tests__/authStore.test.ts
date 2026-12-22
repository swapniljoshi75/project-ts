import * as SecureStore from 'expo-secure-store';
import { SECURE_KEYS } from '@/services/storage/secureStorage';
import { useAuthStore } from '@/store/auth.store';
import type { User } from '@/types/user';

/**
 * The session life cycle against a fake API: sign in, finish the profile,
 * restart the app, log out. (The real API has its own tests in backend/test.)
 */
const user = (overrides: Partial<User> = {}): User => ({
  id: 'u1',
  email: 'dev.user@touchstack.dev',
  firstName: 'Dev',
  lastName: 'User',
  username: null,
  dateOfBirth: null,
  gender: null,
  avatarUrl: null,
  detailsConfirmed: false,
  isProfileComplete: false,
  createdAt: '2026-12-22T00:00:00.000Z',
  updatedAt: '2026-12-22T00:00:00.000Z',
  lastLoginAt: '2026-12-22T00:00:00.000Z',
  ...overrides,
});

type Route = (init: RequestInit & { url: string }) => { status: number; body?: unknown };
let routes: Record<string, Route> = {};
const calls: string[] = [];

const json = (status: number, body?: unknown) =>
  ({ ok: status >= 200 && status < 300, status, json: async () => body }) as unknown as Response;

beforeEach(() => {
  routes = {};
  calls.length = 0;
  (SecureStore as unknown as { __store: Map<string, string> }).__store.clear();
  useAuthStore.setState({ status: 'restoring', token: null, user: null });
  global.fetch = jest.fn(async (input: RequestInfo | URL, init: RequestInit = {}) => {
    const url = String(input);
    const key = `${init.method ?? 'GET'} ${new URL(url).pathname}`;
    calls.push(key);
    const route = routes[key];
    if (!route) throw new TypeError('Network request failed');
    const { status, body } = route({ ...init, url });
    return json(status, body);
  }) as typeof fetch;
});

const confirmed = user({ dateOfBirth: '1995-04-12', gender: 'male', detailsConfirmed: true });
const complete = user({ username: 'dev.user', dateOfBirth: '1995-04-12', gender: 'male', detailsConfirmed: true, isProfileComplete: true });

describe('auth store', () => {
  it('starts signed out when nothing is saved', async () => {
    await useAuthStore.getState().restoreSession();
    expect(useAuthStore.getState().status).toBe('signedOut');
  });

  it('signs in a new person: details from Google first, then the username', async () => {
    routes['POST /v1/auth/dev'] = () => ({ status: 200, body: { token: 't1', user: user(), isNew: true } });
    await useAuthStore.getState().signInWithGoogle();
    expect(useAuthStore.getState().status).toBe('needsDetails');
    expect(await SecureStore.getItemAsync(SECURE_KEYS.session)).toBe('t1');

    routes['PUT /v1/me/details'] = (init) => {
      expect((init.headers as Record<string, string>).Authorization).toBe('Bearer t1');
      return { status: 200, body: { user: confirmed } };
    };
    await useAuthStore.getState().saveDetails({ firstName: 'Dev', lastName: 'User', dateOfBirth: '1995-04-12', gender: 'male' });
    expect(useAuthStore.getState().status).toBe('needsUsername');

    // Back to the details and forward again loses nothing.
    useAuthStore.getState().editDetails();
    expect(useAuthStore.getState().status).toBe('needsDetails');
    useAuthStore.setState({ status: 'needsUsername' });

    routes['PUT /v1/me/username'] = (init) => {
      expect(JSON.parse(String(init.body))).toEqual({ username: 'dev.user' });
      return { status: 200, body: { user: complete } };
    };
    await useAuthStore.getState().saveUsername('dev.user');
    expect(useAuthStore.getState().status).toBe('signedIn');
  });

  it('sends a returning person with a profile straight in', async () => {
    routes['POST /v1/auth/dev'] = () => ({ status: 200, body: { token: 't1', user: complete, isNew: false } });
    await useAuthStore.getState().signInWithGoogle();
    expect(useAuthStore.getState().status).toBe('signedIn');
  });

  it('restores a saved session on restart', async () => {
    await SecureStore.setItemAsync(SECURE_KEYS.session, 't1');
    routes['GET /v1/me'] = () => ({ status: 200, body: { user: complete } });
    await useAuthStore.getState().restoreSession();
    expect(useAuthStore.getState()).toMatchObject({ status: 'signedIn', token: 't1' });
  });

  it('drops a session the API no longer accepts', async () => {
    await SecureStore.setItemAsync(SECURE_KEYS.session, 'old');
    routes['GET /v1/me'] = () => ({ status: 401, body: { error: { code: 'UNAUTHENTICATED', message: 'Please sign in again.' } } });
    await useAuthStore.getState().restoreSession();
    expect(useAuthStore.getState().status).toBe('signedOut');
    expect(await SecureStore.getItemAsync(SECURE_KEYS.session)).toBeNull();
  });

  it('keeps the person signed in when offline, using the last known profile', async () => {
    await SecureStore.setItemAsync(SECURE_KEYS.session, 't1');
    await SecureStore.setItemAsync(SECURE_KEYS.user, JSON.stringify(complete));
    await useAuthStore.getState().restoreSession();
    expect(useAuthStore.getState().status).toBe('signedIn');
  });

  it('shows a taken username on the field', async () => {
    useAuthStore.setState({ status: 'needsUsername', token: 't1', user: confirmed });
    routes['PUT /v1/me/username'] = () => ({
      status: 409,
      body: { error: { code: 'USERNAME_TAKEN', message: 'That username is taken.', fields: { username: 'That username is taken.' } } },
    });
    await expect(useAuthStore.getState().saveUsername('taken')).rejects.toMatchObject({
      code: 'USERNAME_TAKEN',
      fields: { username: 'That username is taken.' },
    });
    expect(useAuthStore.getState().status).toBe('needsUsername');
  });

  it('logs out: ends the session on the server and forgets it here', async () => {
    useAuthStore.setState({ status: 'signedIn', token: 't1', user: complete });
    await SecureStore.setItemAsync(SECURE_KEYS.session, 't1');
    routes['POST /v1/auth/logout'] = () => ({ status: 204 });
    await useAuthStore.getState().signOut();
    expect(calls).toContain('POST /v1/auth/logout');
    expect(useAuthStore.getState().status).toBe('signedOut');
    expect(await SecureStore.getItemAsync(SECURE_KEYS.session)).toBeNull();
  });
});
