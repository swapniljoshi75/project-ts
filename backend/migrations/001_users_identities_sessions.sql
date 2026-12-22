-- Users, how they sign in, and their sessions.
--
-- Designed to grow: a user can later link more sign-in methods (a verified
-- mobile number next to Google), and walls, wall members (admin / member
-- roles, like group chats), friend requests, friendships and friend lists
-- will reference users.id. See backend/README.md, "Data model".

create extension if not exists citext;

create table users (
  id                   uuid primary key default gen_random_uuid(),
  email                citext unique,
  first_name           text check (char_length(first_name) between 1 and 50),
  last_name            text check (char_length(last_name) between 1 and 50),
  -- Instagram-style handle: unique regardless of case. Null until the profile is set up.
  username             citext unique check (username ~ '^[a-z0-9._]{3,30}$'),
  date_of_birth        date check (date_of_birth <= current_date),
  gender               text check (gender in ('male', 'female', 'other', 'prefer_not_to_say')),
  avatar_url           text,
  -- For later: a mobile number to verify (or to sign in with).
  phone_number         text unique,
  phone_verified_at    timestamptz,
  profile_completed_at timestamptz,
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now(),
  last_login_at        timestamptz not null default now()
);

-- One row per way a user signs in. Google today; a phone number later.
create table auth_identities (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null references users (id) on delete cascade,
  provider         text not null check (provider in ('google', 'phone', 'dev')),
  provider_user_id text not null,
  email            citext,
  created_at       timestamptz not null default now(),
  last_used_at     timestamptz not null default now(),
  unique (provider, provider_user_id)
);
create index auth_identities_user_id_idx on auth_identities (user_id);

-- Signed-in devices. Logging out revokes the session; the user is kept.
create table sessions (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references users (id) on delete cascade,
  created_at  timestamptz not null default now(),
  expires_at  timestamptz not null,
  revoked_at  timestamptz,
  user_agent  text
);
create index sessions_user_id_idx on sessions (user_id);
