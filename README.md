# touchstack

> *Every moment deserves a place.*

A personal memory wall: hang your photographs on a wide, horizontal wall, like a real wall at home.

## Current state

We're building the app one step at a time. Right now it contains only the **first landing page**:

- A header with the touchstack logo (an orange "ts" polaroid), name and tagline
- An off-white gallery wall of sample photos, polaroids, paintings, quotes and tickets
  (bundled in `public/wall/`, credits in `public/wall/CREDITS.md`)
- A taped-up welcome card: *"Every moment deserves a place on your wall."*
- An **Add Your First Moment** button, which is visible but **not clickable yet**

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

## Structure

```
src/
├─ main.jsx                       # Entry point, local fonts
├─ index.css                      # Tailwind theme, wall texture, animations
├─ App.jsx                        # Page layout
└─ components/
   ├─ Header/Header.jsx           # Logo, name, tagline
   └─ Landing/
      ├─ Landing.jsx              # Landing page: sample wall + welcome card
      ├─ WallItem.jsx             # Polaroids, prints, frames, notes, tickets, photo strip
      └─ wallItems.js             # What hangs where on the sample wall
```

**Stack:** React 19 · JavaScript (JSX) · Vite · Tailwind CSS v4 · lucide-react. Fonts (Inter, Playfair Display, Caveat) are bundled from npm, so the page makes no network requests.
