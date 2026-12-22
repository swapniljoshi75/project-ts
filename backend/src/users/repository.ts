import type { Db } from '../db/pool.js';
import { HttpError } from '../http/errors.js';
import type { DetailsInput, ProfileInput } from './validation.js';

export type Gender = 'male' | 'female' | 'other' | 'prefer_not_to_say';

/** A user as the API returns it. */
export type User = {
  id: string;
  email: string | null;
  firstName: string | null;
  lastName: string | null;
  username: string | null;
  dateOfBirth: string | null;
  gender: Gender | null;
  avatarUrl: string | null;
  /** Sign-up step 1 (name, date of birth, gender) is done. */
  detailsConfirmed: boolean;
  /** Sign-up is done: details confirmed and a username chosen. */
  isProfileComplete: boolean;
  createdAt: string;
  updatedAt: string;
  lastLoginAt: string;
};

type Row = {
  id: string;
  email: string | null;
  first_name: string | null;
  last_name: string | null;
  username: string | null;
  date_of_birth: string | null;
  gender: Gender | null;
  avatar_url: string | null;
  details_confirmed_at: Date | null;
  profile_completed_at: Date | null;
  created_at: Date;
  updated_at: Date;
  last_login_at: Date;
};

const toUser = (row: Row): User => ({
  id: row.id,
  email: row.email,
  firstName: row.first_name,
  lastName: row.last_name,
  username: row.username,
  dateOfBirth: row.date_of_birth,
  gender: row.gender,
  avatarUrl: row.avatar_url,
  detailsConfirmed: row.details_confirmed_at !== null,
  isProfileComplete: row.profile_completed_at !== null,
  createdAt: row.created_at.toISOString(),
  updatedAt: row.updated_at.toISOString(),
  lastLoginAt: row.last_login_at.toISOString(),
});

/** What a sign-in provider tells us about the person. */
export type Identity = {
  provider: 'google' | 'dev';
  providerUserId: string;
  email: string | null;
  firstName: string | null;
  lastName: string | null;
  avatarUrl: string | null;
  /** Only when the person shared them with Google: used to pre-fill sign-up. */
  dateOfBirth?: string | null;
  gender?: Gender | null;
};

const isUniqueViolation = (error: unknown, constraint: string) =>
  typeof error === 'object' && error !== null && (error as { code?: string }).code === '23505' && (error as { constraint?: string }).constraint === constraint;

/** All SQL for users and their sign-in identities lives here. */
export class UserRepository {
  constructor(private readonly db: Db) {}

  async findById(id: string): Promise<User | null> {
    const { rows } = await this.db.query<Row>('select * from users where id = $1', [id]);
    return rows[0] ? toUser(rows[0]) : null;
  }

  /**
   * Finds the user behind a sign-in, or creates one with what the provider
   * shared (name, email, photo). The profile is finished later. Never creates
   * a second user for the same Google account or email.
   */
  async signIn(identity: Identity): Promise<{ user: User; isNew: boolean }> {
    const client = await this.db.connect();
    try {
      await client.query('begin');
      const existing = await client.query<{ user_id: string }>(
        'update auth_identities set last_used_at = now(), email = $3 where provider = $1 and provider_user_id = $2 returning user_id',
        [identity.provider, identity.providerUserId, identity.email],
      );
      let userId = existing.rows[0]?.user_id;
      let isNew = false;
      if (!userId) {
        // Same email already signed up another way: link to that user instead of creating a duplicate.
        const byEmail = identity.email ? await client.query<{ id: string }>('select id from users where email = $1', [identity.email]) : null;
        userId = byEmail?.rows[0]?.id;
        if (!userId) {
          const created = await client.query<{ id: string }>(
            'insert into users (email, first_name, last_name, avatar_url, date_of_birth, gender) values ($1, $2, $3, $4, $5, $6) returning id',
            [identity.email, identity.firstName, identity.lastName, identity.avatarUrl, identity.dateOfBirth ?? null, identity.gender ?? null],
          );
          userId = created.rows[0]!.id;
          isNew = true;
        }
        await client.query('insert into auth_identities (user_id, provider, provider_user_id, email) values ($1, $2, $3, $4)', [
          userId,
          identity.provider,
          identity.providerUserId,
          identity.email,
        ]);
      }
      // Until the person confirms their details, keep the pre-fill fresh from what Google shares.
      const { rows } = await client.query<Row>(
        `update users
            set last_login_at = now(),
                first_name = case when details_confirmed_at is null then coalesce(first_name, $2) else first_name end,
                last_name = case when details_confirmed_at is null then coalesce(last_name, $3) else last_name end,
                date_of_birth = case when details_confirmed_at is null then coalesce(date_of_birth, $4) else date_of_birth end,
                gender = case when details_confirmed_at is null then coalesce(gender, $5) else gender end,
                avatar_url = coalesce(avatar_url, $6)
          where id = $1
        returning *`,
        [userId, identity.firstName, identity.lastName, identity.dateOfBirth ?? null, identity.gender ?? null, identity.avatarUrl],
      );
      await client.query('commit');
      return { user: toUser(rows[0]!), isNew };
    } catch (error) {
      await client.query('rollback');
      throw error;
    } finally {
      client.release();
    }
  }

  async isUsernameAvailable(username: string, excludeUserId?: string): Promise<boolean> {
    const { rows } = await this.db.query<{ id: string }>('select id from users where username = $1', [username]);
    return !rows[0] || rows[0].id === excludeUserId;
  }

  /** Of these usernames, the ones nobody has yet. */
  async freeUsernames(candidates: string[]): Promise<string[]> {
    const { rows } = await this.db.query<{ username: string }>('select username from users where username = any($1::citext[])', [candidates]);
    const taken = new Set(rows.map((row) => row.username.toLowerCase()));
    return candidates.filter((name) => !taken.has(name));
  }

  /** Sign-up step 1: confirm name, date of birth and gender. */
  async saveDetails(id: string, input: DetailsInput): Promise<User> {
    return this.update(
      id,
      `first_name = $2, last_name = $3, date_of_birth = $4, gender = $5,
       details_confirmed_at = coalesce(details_confirmed_at, now()),
       profile_completed_at = case when username is not null then coalesce(profile_completed_at, now()) end`,
      [input.firstName, input.lastName, input.dateOfBirth, input.gender],
    );
  }

  /** Sign-up step 2 (or a later change): the username. Finishes sign-up once the details are confirmed. */
  async saveUsername(id: string, username: string): Promise<User> {
    return this.update(
      id,
      `username = $2,
       profile_completed_at = case when details_confirmed_at is not null then coalesce(profile_completed_at, now()) end`,
      [username],
    );
  }

  /** Edit profile: everything at once. */
  async saveProfile(id: string, input: ProfileInput): Promise<User> {
    return this.update(
      id,
      `username = $2, first_name = $3, last_name = $4, date_of_birth = $5, gender = $6,
       details_confirmed_at = coalesce(details_confirmed_at, now()),
       profile_completed_at = coalesce(profile_completed_at, now())`,
      [input.username, input.firstName, input.lastName, input.dateOfBirth, input.gender],
    );
  }

  private async update(id: string, assignments: string, values: unknown[]): Promise<User> {
    try {
      const { rows } = await this.db.query<Row>(`update users set ${assignments}, updated_at = now() where id = $1 returning *`, [id, ...values]);
      if (!rows[0]) throw new HttpError(404, 'NOT_FOUND', 'This account no longer exists.');
      return toUser(rows[0]);
    } catch (error) {
      if (isUniqueViolation(error, 'users_username_key')) {
        throw new HttpError(409, 'USERNAME_TAKEN', 'That username is taken.', { username: 'That username is taken.' });
      }
      throw error;
    }
  }
}
