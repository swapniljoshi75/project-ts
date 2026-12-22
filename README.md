# Life Moments Wall

> *Every moment deserves a place.*

A personal memory wall: hang your photographs on a wide, horizontal wall, like a real wall at home.

## Repository

| Folder | What it is |
| --- | --- |
| [`frontend/`](frontend/) | The web app: the landing page (React 19, Vite, Tailwind CSS v4) |
| [`mobile/`](mobile/README.md) | The mobile app (Expo, React Native): splash, landing page, Google sign-in, profile setup, the (empty) wall page |
| [`backend/`](backend/README.md) | The API for the mobile app (Node.js, Express, PostgreSQL) |

The mobile app reuses the web landing page's wall layout and photos from `frontend/`.

## Web app (`frontend/`)

Right now it contains only the **first landing page**:

- An off-white gallery wall of sample photos of life moments, polaroids, quotes, notes, stickers and tickets
  (bundled in `frontend/public/wall/`, credits in `frontend/public/wall/CREDITS.md`)
- A welcome card over the wall: *"Every moment deserves a place on your wall."*
- A **Design Your Own Wall** button, which is visible but **not clickable yet**

Requirements: Node.js 20.19+ and npm.

```bash
cd frontend
npm install
npm run dev          # http://localhost:5173
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Build into `frontend/dist/` |
| `npm run preview` | Serve the production build |

```
frontend/src/
├─ main.jsx                       # Entry point, local fonts
├─ index.css                      # Tailwind theme, wall texture, animations
├─ App.jsx                        # Page layout
└─ components/
   └─ Landing/
      ├─ Landing.jsx              # Landing page: sample wall + welcome card
      ├─ IntroCard.jsx            # The welcome card
      ├─ Room.jsx                 # Floor, couch, sideboard and lamp
      ├─ WallItem.jsx             # Polaroids, prints, frames, notes, tickets, photo strip
      ├─ wallItems.js             # What hangs where on the sample wall (shared with mobile)
      └─ roomLayout.js            # Wall, floor and furniture sizes (shared with mobile)
```

**Stack:** React 19 · JavaScript (JSX) · Vite · Tailwind CSS v4 · lucide-react. Fonts (Inter, Playfair Display, Caveat) are bundled from npm, so the page makes no network requests.

## Mobile app and backend

```bash
cd backend && npm install && npm run dev       # API on :4000 (needs PostgreSQL, see backend/README.md)
cd mobile && npm install && npx expo start     # press "a" for the Android emulator
```

See [`mobile/README.md`](mobile/README.md) and [`backend/README.md`](backend/README.md).
