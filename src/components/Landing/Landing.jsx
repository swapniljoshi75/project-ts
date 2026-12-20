import { Plus } from 'lucide-react';

/** Dashed outlines hinting at frames that will one day hang on the wall. */
const GHOST_FRAMES = [
  { w: 160, h: 200, x: -400, y: -60, r: -5 },
  { w: 220, h: 160, x: 400, y: -150, r: 4 },
  { w: 130, h: 130, x: -340, y: 190, r: 3 },
  { w: 150, h: 190, x: 390, y: 140, r: -3 },
];

function HeartSticker() {
  return (
    <svg viewBox="0 0 100 100" width="46" height="46" aria-hidden className="sticker">
      <path d="M50 86 C18 64 8 46 14 30 C20 14 42 12 50 30 C58 12 80 14 86 30 C92 46 82 64 50 86Z" fill="#e45d62" />
    </svg>
  );
}

function SparkleSticker() {
  return (
    <svg viewBox="0 0 100 100" width="44" height="44" aria-hidden className="sticker">
      <path d="M44 10 C47 36 52 41 78 44 C52 47 47 52 44 78 C41 52 36 47 10 44 C36 41 41 36 44 10Z" fill="#f4c55c" />
      <path d="M76 58 C77 70 79 72 90 73 C79 74 77 76 76 88 C75 76 73 74 62 73 C73 72 75 70 76 58Z" fill="#f7d98a" />
    </svg>
  );
}

/** First-run landing: an empty wall waiting for its first memory. */
export function Landing() {
  return (
    <main className="wall-warm relative flex min-h-0 flex-1 items-center justify-center overflow-hidden">
      {/* Gallery lighting */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(120% 70% at 50% -12%, rgba(255,246,228,.55), transparent 62%), radial-gradient(140% 120% at 50% 45%, transparent 58%, rgba(30,18,8,.12) 100%)',
        }}
      />

      {GHOST_FRAMES.map((f, i) => (
        <div
          key={i}
          aria-hidden
          className="fade-in absolute hidden rounded-[3px] border-2 border-dashed border-[#8a6a4a]/25 md:block"
          style={{
            width: f.w,
            height: f.h,
            left: `calc(50% + ${f.x - f.w / 2}px)`,
            top: `calc(50% + ${f.y - f.h / 2}px)`,
            rotate: `${f.r}deg`,
            animationDelay: `${100 + i * 80}ms`,
          }}
        />
      ))}
      <div className="fade-in absolute hidden md:block" style={{ left: 'calc(50% - 330px)', top: 'calc(50% - 190px)', rotate: '-12deg', animationDelay: '500ms' }}>
        <HeartSticker />
      </div>
      <div className="fade-in absolute hidden md:block" style={{ left: 'calc(50% + 300px)', top: 'calc(50% - 30px)', rotate: '10deg', animationDelay: '650ms' }}>
        <SparkleSticker />
      </div>

      <section className="rise-in relative mx-4 max-w-md rounded-[28px] bg-paper/85 px-7 py-8 text-center text-ink shadow-float ring-1 ring-black/5 backdrop-blur-md sm:px-10 sm:py-10">
        <div className="mx-auto mb-5 w-fit -rotate-3 bg-white p-2 pb-7 shadow-soft">
          <div className="grid h-20 w-24 place-items-center bg-gradient-to-br from-[#f3d6bf] to-[#e3b898]">
            <Plus className="text-white" size={30} strokeWidth={2.5} />
          </div>
        </div>
        <h1 className="font-serif text-[28px] leading-tight sm:text-[32px]">Your wall is waiting for its first memory.</h1>
        <p className="mt-3 text-[15px] text-ink-soft">Start collecting the moments that make life beautiful.</p>
        <div className="mt-7 flex justify-center">
          {/* Not wired up yet — the creation flow comes next. */}
          <button
            type="button"
            disabled
            aria-disabled="true"
            className="flex h-12 cursor-default items-center gap-2 rounded-full bg-ink px-6 text-[15px] font-medium text-paper shadow-soft"
          >
            <Plus size={18} /> Add Your First Moment
          </button>
        </div>
      </section>
    </main>
  );
}
