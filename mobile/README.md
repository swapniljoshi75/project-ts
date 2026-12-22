# touchstack — mobile app

> *Every moment deserves a place.*

The Expo (React Native) app for touchstack. It talks to the touchstack API in [`../server`](../server)
(Node.js + PostgreSQL).

## What it does today

1. **Splash screen** at every launch while the saved session is checked. Signed-in people stay on
   it for a moment and then go straight into the app, never to the landing page.
2. **Landing page** (signed-out people only): the web landing page rebuilt natively. **Design Your
   Own Wall** opens sign-in.
3. **Sign in with Google.** New people go on to set up their profile; returning people with a
   profile go straight to home.
4. **Profile setup**, on one page: an Instagram-style username (checked live: letters, numbers,
   `_` and `.`, 3–30 characters, unique), first name, last name, date of birth (native picker, 13+)
   and gender.
5. **Home**: an empty page for now, with **Edit profile** (same form, filled in) and **Log out**.
   Logging out ends the session; the account and profile stay.

Route guards in `src/app/_layout.tsx` show only the screens that fit where the person is
(signed out / profile not set up / signed in), so back can't return to sign-in after signing in,
and the profile form can't be reopened once it is done.

## Run it

You need the API running first (see [`../server/README.md`](../server/README.md)):

```bash
cd server && npm install && npm run dev      # API on http://localhost:4000
```

Then the app:

```bash
cd mobile
npm install
cp .env.example .env        # optional: API address, Google client IDs
npx expo run:android        # or: npx expo run:ios (macOS)
```

**A development build is required** (`npx expo run:android` / `run:ios`), not Expo Go, because
Google Sign-In is a native module that Expo Go doesn't include. After the first build, `npx expo
start` reloads JavaScript changes into it.

The app finds the API on this computer by itself (`10.0.2.2:4000` from the Android emulator,
`localhost:4000` from the iOS simulator). On a real phone set `EXPO_PUBLIC_API_URL` to your
computer's LAN address.

| Command | What it does |
| --- | --- |
| `npx expo run:android` | Build and install the development build on the Android emulator |
| `npx expo run:ios` | Same for the iOS simulator (macOS only) |
| `npx expo start` | Dev server for an installed development build |
| `npm test` | Unit tests (validation, sign-in/session life cycle) |
| `npm run typecheck` | TypeScript check (strict) |

## Google sign-in setup

Until Google is set up, **debug builds sign in with a test account** through the API's
development-only endpoint (the sign-in page says so). Release builds never do this, and the API
refuses it in production.

To turn on real Google sign-in, create OAuth clients in the Google Cloud console (APIs & Services >
Credentials), in one project:

1. **Web application** client. Its ID goes in `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` (app) and
   `GOOGLE_CLIENT_IDS` (server). The app asks Google for ID tokens issued to this client, and the
   API checks them.
2. **Android** client: package `com.touchstack.app` and the SHA-1 of the signing key
   (`cd android && ./gradlew signingReport` after the first `npx expo run:android`; add the
   release/Play key later too).
3. **iOS** client: bundle ID `com.touchstack.app`. Its ID goes in
   `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID` (and in `GOOGLE_CLIENT_IDS` on the server). `app.config.js`
   adds the URL scheme iOS needs from it.

Then rebuild the app (`npx expo run:android`).

## Structure

```
mobile/
├─ app.json, app.config.js, metro.config.js, tsconfig.json, .env.example
└─ src/
   ├─ app/                         # Expo Router screens + route guards (_layout.tsx)
   │  ├─ index.tsx                 # landing page
   │  ├─ sign-in.tsx               # Continue with Google
   │  ├─ setup-profile.tsx         # username, name, DOB, gender
   │  ├─ home.tsx                  # empty home, edit profile, log out
   │  └─ edit-profile.tsx
   ├─ features/
   │  ├─ auth/                     # GoogleButton, googleSignIn (native module), authApi
   │  ├─ profile/                  # ProfileForm, Avatar, profileApi
   │  ├─ onboarding/               # UsernameField (+ live availability), DOB field, gender
   │  └─ landing/                  # landing page scene
   ├─ store/auth.store.ts          # session life cycle (Zustand); token in SecureStore
   ├─ services/api/                # fetch client, AppError
   ├─ services/storage/            # SecureStore (session) / AsyncStorage (lamp setting)
   ├─ validation/schemas.ts        # profile rules (Zod), the same as the API's
   ├─ components/, theme/, config/env.ts, constants/, utils/
   └─ __tests__/
```

The session token lives only in SecureStore (Keychain / Keystore). The landing page's wall is
shared with the web app (`../src/components/Landing/`, `../public/wall`), which `metro.config.js`
lets Metro read.
