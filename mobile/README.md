# touchstack — mobile app

> *Every moment deserves a place.*

The Expo (React Native) app for touchstack. It talks to the touchstack API in [`../backend`](../backend)
(Node.js + PostgreSQL).

## What it does today

1. **Splash screen** (white) at every launch while the saved session is checked. Signed-in people
   stay on it for a moment and then go straight into the app, never to the landing page.
2. **Landing page** (signed-out people only): the web landing page rebuilt natively, with
   **Continue with Google** on its card.
3. **About you** (sign-up step 1): first and last name, date of birth (native picker, 13+) and
   gender. The name comes from the Google account; date of birth and gender are entered here.
4. **Pick a username** (step 2): Instagram-style (letters, numbers, `_` and `.`, 3–30 characters,
   unique, checked live). Free suggestions from the person's name; the first is filled in, any can
   be picked or edited. Returning people skip both steps.
5. **Wall page** (home): empty for now, with only a log-out button. Logging out ends the
   session; the account and profile stay.

Everything after the landing page is plain white (`whitePalette`, applied by `<Screen>`); only the
landing page keeps the wall, room and lamp.

Route guards in `src/app/_layout.tsx` show only the screens that fit where the person is
(signed out / profile not set up / signed in), so back can't return to sign-in after signing in,
and the profile form can't be reopened once it is done.

## Run it

You need the API running first (see [`../backend/README.md`](../backend/README.md)):

```bash
cd backend && npm install && npm run dev      # API on http://localhost:4000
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
   `GOOGLE_CLIENT_IDS` (backend). The app asks Google for ID tokens issued to this client, and the
   API checks them.
2. **Android** client: package `com.touchstack.app` and the SHA-1 of the signing key
   (`cd android && ./gradlew signingReport` after the first `npx expo run:android`; add the
   release/Play key later too).
3. **iOS** client: bundle ID `com.touchstack.app`. Its ID goes in
   `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID` (and in `GOOGLE_CLIENT_IDS` on the backend). `app.config.js`
   adds the URL scheme iOS needs from it.

4. Google sign-in asks only for name and email (`profile`, `email`), which need no Google
   verification. Birthday and gender are typed on "About you". (The backend can still pre-fill
   them from the People API if the app later asks for the sensitive `user.birthday.read` and
   `user.gender.read` scopes, once Google has verified the app.)

Then rebuild the app (`npx expo run:android`).

## Development build with EAS (real devices)

Google sign-in is a native module, so it does not run in Expo Go. Install a development build of
touchstack on the phone once; after that `npx expo start` and fast refresh work as in Expo Go.

One-time setup (an Expo account is free):

```bash
npm install -g eas-cli
eas login
cd mobile
eas init                                   # links the app to an Expo project (adds its id to app.json)

# The Google Web client ID is set in eas.json (it is public). .env is not uploaded to EAS,
# so add the iOS client ID there too, or as an EAS variable, once you build for iOS:
#   eas env:create --environment development --visibility plaintext --name EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID --value <ios client id>

eas build --profile development --platform android
```

The first build asks to generate an Android keystore: say yes. Then add that key's SHA-1 to Google:
`eas credentials -p android` > development > shows **SHA1 Fingerprint**. In the Google Cloud console
create an **Android** OAuth client with package `com.touchstack.app` and that SHA-1 (keep the one for
your local debug key too if you have it). Without this, Google sign-in fails with `DEVELOPER_ERROR`.

When the build finishes, open its link (or scan the QR code) on the phone and install the APK.

Every day:

```bash
cd backend && npm run dev
cd mobile && npx expo start               # open touchstack on the phone, pick this server / scan the QR
```

The phone must reach both the Mac's Metro server and the API, so keep it on the same Wi-Fi and set
`EXPO_PUBLIC_API_URL=http://<mac ip>:4000` in `mobile/.env`. JavaScript changes arrive instantly.
Rebuild (`eas build --profile development --platform android`) only after native changes: a new
native package, `app.json`/`app.config.js` changes, or new Google client IDs.

## Structure

```
mobile/
├─ app.json, app.config.js, metro.config.js, tsconfig.json, .env.example
└─ src/
   ├─ app/                         # Expo Router screens + route guards (_layout.tsx)
   │  ├─ index.tsx                 # landing page (with Continue with Google)
   │  ├─ about-you.tsx             # sign-up step 1: name, DOB, gender (name from Google)
   │  ├─ choose-username.tsx       # sign-up step 2: username + suggestions
   │  └─ home.tsx                  # the wall page (empty), log out
   ├─ features/
   │  ├─ auth/                     # GoogleButton, googleSignIn (native module), authApi
   │  ├─ profile/                  # ProfileForm, profileApi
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
shared with the web app (`../frontend/src/components/Landing/`, `../frontend/public/wall`), which `metro.config.js`
lets Metro read.
