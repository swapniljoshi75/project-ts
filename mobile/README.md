# touchstack — mobile app

> *Every moment deserves a place.*

The Expo (React Native) app for touchstack. This is the **foundation**: the landing page,
passwordless sign-in with a one-time code, profile onboarding, profile editing, log out, and
the signed-in app shell with four (empty) tabs. Product features get built into the tabs one by one.

The app is set in the same living room as the web landing page: the gallery wall, the red-orange
couch, the sideboard with its lamp, elephant and sunflower, and the wooden floor. In the signed-in
app the **floor is the tab bar**: it is divided into four areas (Home, Explore, Create, Profile)
and a round rug slides to the selected one. Tapping the lamp switches the whole room between
daylight and evening, as on the web.

> ⚠️ **Development-only sign-in.** There is no SMS gateway yet. The mock auth service accepts only
> the code **`123456`** for every number. Replace `MockAuthService` with a real OTP provider before
> any production release (see [Swapping in a real backend](#swapping-in-a-real-backend)).

## Requirements

- Node.js 20.19+ and npm
- For Android: Android Studio with an emulator (or a device with Expo Go)
- For iOS: macOS with Xcode and an iOS simulator (or an iPhone with Expo Go)

## Run it

```bash
cd mobile
npm install
npx expo start
```

Then press **a** for the Android emulator, **i** for the iOS simulator, or scan the QR code with
**Expo Go** on a phone.

| Command | What it does |
| --- | --- |
| `npx expo start` | Start the dev server (Expo Go or a development build) |
| `npx expo run:android` | Build and install a native development build on the Android emulator |
| `npx expo run:ios` | Build and install a native development build on the iOS simulator (macOS only) |
| `npm run web` | Browser preview (development only, see below) |
| `npm test` | Unit tests (Jest) |
| `npm run typecheck` | TypeScript check (strict) |

### Expo Go or a development build?

Every native module the app uses ships inside **Expo Go** for SDK 58 (Router, Reanimated,
SecureStore, AsyncStorage, the date picker, SVG, linear gradients, haptics), so `npx expo start`
+ Expo Go is enough. You need a **development build** (`npx expo run:android` / `run:ios`, or
`eas build --profile development`) once a library with native code outside Expo Go is added, or
to test the app icon, splash screen and app name as they ship.

### Web preview

`npm run web` opens the app in a browser, which is handy for a quick look. It is not a target
platform: the browser has no secure store (the session falls back to local storage) and no native
date picker (date of birth is typed as YYYY-MM-DD).

## How it flows

```
Splash ──(saved session?)──► Main app (tabs)
   │
   └──► Landing ──► Login (mobile number or username) ──► OTP (123456)
                                                          │
                         existing profile ◄───────────────┤
                         new number ──► Username ──► Gender & birthday ──► Confirm ──► Main app
```

- **Splash** restores the saved session behind a short animation, then opens the right place.
- **Login** takes a mobile number (India +91 by default, with a country picker) or a username.
  A username is resolved to its mobile number by the auth service; the code goes to that number.
- **OTP**: six boxes, auto-advance, paste / SMS autofill, resend after 30 s, edit number, 5 tries.
- **Onboarding** only runs for a new number. It creates the user once, at "Complete profile".
- **Profile tab**: details, *Edit profile* (username with live availability, gender, birthday;
  photo placeholder) and *Log out*. Logging out ends the session only; the profile stays, and the
  next login (by number or username) goes straight to the app.

Navigation guards live in `src/app/_layout.tsx`: each route group is wrapped in
`Stack.Protected` and only reachable in the matching auth state (`signedOut`, `onboarding`,
`signedIn`). When the state changes, unreachable screens are dropped, so *back* can never return to
login after signing in, and onboarding can't be reopened once it's complete.

## Project structure

```
mobile/
├─ app.json, metro.config.js, tsconfig.json, .env.example
├─ assets/                     # app icon, splash, wall texture
└─ src/
   ├─ app/                     # Expo Router routes (screens only)
   │  ├─ _layout.tsx           # fonts, session restore, splash, navigation guards
   │  ├─ (public)/             # index (landing), login, otp
   │  ├─ (onboarding)/         # username, personal-info, confirmation
   │  └─ (authenticated)/
   │     ├─ (tabs)/            # _layout (room tab bar), home, explore, create, profile
   │     └─ profile/edit.tsx
   ├─ components/
   │  ├─ room/                 # the shared environment: wall, couch, sideboard, floor, sample wall
   │  ├─ navigation/           # RoomTabBar + FloorNav (the floor as tab bar)
   │  ├─ brand/, common/, forms/, layout/
   ├─ features/
   │  ├─ landing/              # landing scene, welcome card, living room
   │  ├─ auth/                 # AuthService interface, MockAuthService, session service, login UI
   │  ├─ onboarding/           # username availability + suggestions, gender, date of birth
   │  └─ profile/              # profile details, avatar
   ├─ services/
   │  ├─ api/                  # AppError (central error handling), HTTP client, latency
   │  ├─ database/             # MockTable: the on-device mock database
   │  ├─ repositories/         # UserRepository interface + MockUserRepository
   │  └─ storage/              # secureStorage (SecureStore) and keyValueStorage (AsyncStorage)
   ├─ store/                   # Zustand: auth, user, onboarding draft, room (lamp), toast
   ├─ theme/                   # colours (daylight + evening), typography, spacing
   ├─ validation/schemas.ts    # every validation rule (Zod)
   ├─ config/, constants/, hooks/, types/, utils/
   └─ __tests__/               # unit tests
```

**Shared with the web app.** The landing page's sample wall uses the web app's own layout module
(`../src/components/Landing/wallItems.js`) and photos (`../public/wall`), so both always hang the
same wall. `metro.config.js` lets Metro read those two folders.

## Data and security

- **User model** (`src/types/user.ts`): `id, mobileNumber, countryCode, username, gender,
  dateOfBirth, profileImage, isProfileCompleted, createdAt, updatedAt, lastLoginAt`.
  Authentication data (`AuthSession` in `src/features/auth/types`) is kept separate.
- Mobile numbers and usernames are unique (usernames case-insensitive); creating or renaming into a
  taken one fails with `MOBILE_TAKEN` / `USERNAME_TAKEN`.
- The **session** (mock access/refresh tokens, expiry) is stored with **expo-secure-store**
  (Keychain / Keystore). Users and the lamp setting are in **AsyncStorage**.
- OTP codes are never stored: pending challenges live in memory in the auth service only.

## Swapping in a real backend

The UI and stores only talk to two interfaces:

- `AuthService` (`src/features/auth/types`) — request / resend / verify OTP, resolve username;
- `UserRepository` (`src/services/repositories/userRepository.ts`) — find, create, update users.

To go live, implement both against your API (Supabase, PostgreSQL behind your API, …), return them
from `src/features/auth/services/index.ts` and `src/services/repositories/index.ts` when
`EXPO_PUBLIC_API_MODE=remote`, and use `src/services/api/client.ts` for requests. No screen changes
are needed. Remove the development OTP note from the OTP screen (it only shows in mock mode).

## Tests

```bash
npm test
```

Covers OTP, username, mobile number and date-of-birth validation; user creation; duplicate username
and mobile number prevention; profile updates; OTP attempts, expiry and resend; existing-user login
(by number and by username); session restoration (including expired sessions and resuming
onboarding); and logout keeping the user.
