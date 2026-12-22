# Life Moments Wall

> *Every moment deserves a place.*

A personal memory wall: hang your photographs on a wide, horizontal wall, like a real wall at home.

## Current state

We're building the app one step at a time. Right now it contains only the **first landing page**:

- An off-white gallery wall of sample photos of life moments, polaroids, quotes, notes, stickers and tickets
  (bundled in `public/wall/`, credits in `public/wall/CREDITS.md`)
- A taped-up welcome card over a slightly dimmed wall: *"Every moment deserves a place on your wall."*
- A **Design Your Own Wall** button, which is visible but **not clickable yet**

## Run it

Requirements: Node.js 20.19+ and npm.

```bash
npm install
npm run dev
```

Then open http://localhost:5173.

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Build into `dist/` |
| `npm run preview` | Serve the production build |

## Mobile app

The Expo (React Native) app lives in [`mobile/`](mobile/README.md): splash, landing page, Google
sign-in, profile setup, and an empty home with edit profile and log out. Its API (Node.js +
PostgreSQL) lives in [`backend/`](backend/README.md).

```bash
cd backend && npm install && npm run dev       # API on :4000 (needs PostgreSQL, see backend/README.md)
cd mobile && npm install && npx expo run:android
```

## Structure

```
src/
├─ main.jsx                       # Entry point, local fonts
├─ index.css                      # Tailwind theme, wall texture, animations
├─ App.jsx                        # Page layout
└─ components/
   └─ Landing/
      ├─ Landing.jsx              # Landing page: sample wall + welcome card
      ├─ IntroCard.jsx            # The welcome card
      ├─ WallItem.jsx             # Polaroids, prints, frames, notes, tickets, photo strip
      └─ wallItems.js             # What hangs where on the sample wall
```

**Stack:** React 19 · JavaScript (JSX) · Vite · Tailwind CSS v4 · lucide-react. Fonts (Inter, Playfair Display, Caveat) are bundled from npm, so the page makes no network requests.
