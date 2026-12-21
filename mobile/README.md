# touchstack — mobile app

> *Every moment deserves a place.*

The Expo (React Native) app for touchstack. For now it contains only the **landing page**, rebuilt
with native components so it matches the web landing page: the slowly scrolling gallery wall, the
red-orange couch, the sideboard with its lamp, plush elephant and sunflower, the wooden floor and
the welcome card. Tapping the lamp switches the room between daylight and evening (remembered on
the device). The **Design Your Own Wall** button is visible but not wired up yet, as on the web.

Features get added one at a time, when asked for.

## Run it

Requirements: Node.js 20.19+ and npm; Android Studio with an emulator, or Xcode with an iOS
simulator (macOS), or the Expo Go app on a phone.

```bash
cd mobile
npm install
npx expo start
```

Press **a** for the Android emulator, **i** for the iOS simulator, or scan the QR code with Expo Go.

| Command | What it does |
| --- | --- |
| `npx expo start` | Start the dev server (works with Expo Go) |
| `npx expo run:android` | Build and install a native development build on the Android emulator |
| `npx expo run:ios` | Build and install a native development build on the iOS simulator (macOS only) |
| `npm run web` | Browser preview (development only) |
| `npm run typecheck` | TypeScript check (strict) |

Everything the app uses ships inside Expo Go (SDK 58). A development build is only needed to see
the real app icon, splash screen and name, or once a native library outside Expo Go is added.

## Structure

```
mobile/
├─ app.json, metro.config.js, tsconfig.json
├─ assets/                    # app icon, splash, wall texture
└─ src/
   ├─ app/                    # Expo Router: _layout.tsx (fonts, lamp setting), index.tsx (landing)
   ├─ features/landing/       # LandingScene, IntroCard (welcome card), LivingRoom
   ├─ components/
   │  ├─ room/                # wall surface, sample wall, couch, sideboard + lamp, floor
   │  ├─ brand/Logo.tsx
   │  └─ common/              # Button, Card, PressableScale
   ├─ store/room.store.ts     # lamp on/off (Zustand, saved in AsyncStorage)
   ├─ theme/                  # colours (daylight + evening), typography, spacing
   └─ hooks/, constants/, services/storage/, utils/
```

**Shared with the web app.** The sample wall uses the web app's own layout module
(`../src/components/Landing/wallItems.js`) and photos (`../public/wall`), so both hang the same
wall. `metro.config.js` lets Metro read those two folders.
