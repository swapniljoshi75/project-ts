# touchstack backend (API)

Node.js (Express 5, TypeScript) + PostgreSQL. Serves the mobile app (`../mobile`).

## Run it

Needs Node.js 22+ and PostgreSQL 14+.

```bash
cd backend
npm install
cp .env.example .env              # set DATABASE_URL and JWT_SECRET
createdb touchstack               # or create it any way you like
npm run dev                       # applies migrations, then serves on http://localhost:4000
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Start with reload on change (runs pending migrations first) |
| `npm run migrate` | Apply pending migrations only |
| `npm test` | API tests against the database in `.env.test` (it gets emptied, use a throwaway one) |
| `npm run build` / `npm start` | Compile to `dist/` and run it (production) |

For tests, create `.env.test` like `.env` but with its own database, e.g.
`DATABASE_URL=postgres://touchstack:touchstack@localhost:5432/touchstack_test`.

## API (all under `/v1`)

| Method | Path | |
| --- | --- | --- |
| POST | `/auth/google` `{ idToken, accessToken? }` | Verify a Google ID token; find or create the user (birthday and gender pre-filled from the People API when the access token allows); returns `{ token, user, isNew }` |
| POST | `/auth/dev` `{ email, firstName?, lastName? }` | Development-only sign-in (needs `ALLOW_DEV_SIGN_IN=true`; always off in production) |
| POST | `/auth/logout` | End this session (the user is kept) |
| GET | `/me` | The signed-in user |
| PUT | `/me/details` `{ firstName, lastName, dateOfBirth, gender }` | Sign-up step 1 |
| PUT | `/me/username` `{ username }` | Sign-up step 2 (finishes sign-up) |
| PUT | `/me/profile` `{ username, firstName, lastName, dateOfBirth, gender }` | Edit everything |
| GET | `/usernames/availability?username=` | Is a username free (and valid)? |
| GET | `/usernames/suggestions` | Up to 5 free usernames from the person's name |

Signed-in requests send `Authorization: Bearer <token>`. Errors are
`{ error: { code, message, fields? } }`, e.g. `USERNAME_TAKEN` (409) or `INVALID_INPUT` (400).

Sessions are rows in `sessions` plus a signed JWT naming the row, so logout revokes a session
immediately. Google tokens are checked for signature, expiry and audience (`GOOGLE_CLIENT_IDS`).

## Data model

Today (`migrations/001_users_identities_sessions.sql`):

- **users**: email, first/last name, username (unique, case-insensitive), date of birth, gender,
  avatar URL, `details_confirmed_at` (step 1), `profile_completed_at` (sign-up done); plus `phone_number` / `phone_verified_at` for later.
- **auth_identities**: how a user signs in (`google` now; `phone` later), unique per provider
  account. A user can have several, so a mobile number can be added as a second way in or a
  required check without a new account.
- **sessions**: one per signed-in device.

Planned, and the reason for the shape above (not built yet):

- **walls** (owner, name, `is_main`): everyone starts with one main wall; more later.
- **wall_members** (wall, user, role `admin` | `member`): the owner stays admin and can make
  others admins, like a group chat.
- **friend_requests** (from, to, status) and **friendships** (a pair of users): friends can see
  each other's walls.
- **friend_lists** + **friend_list_members**: a person's own groupings of friends (close
  friends, family...).

Migrations are plain SQL files run in name order; add `002_...sql` and so on.
