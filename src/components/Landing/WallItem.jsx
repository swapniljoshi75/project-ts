const TAPE_COLORS = ['#e9cf9a', '#e7b1a4', '#bcd3c6', '#cfc4e6', '#f1d77e', '#d8c7b0'];

function Tape({ index }) {
  if (!index) return null;
  return (
    <span
      className="wall-tape"
      style={{ '--tape': TAPE_COLORS[index % TAPE_COLORS.length], rotate: `${((index * 7) % 9) - 4}deg` }}
    />
  );
}

function Pin({ color }) {
  if (!color) return null;
  return <span className="wall-pin" style={{ '--pin': color }} />;
}

function Img({ src, height, className = '' }) {
  return <img src={src} alt="" loading="eager" draggable="false" className={`block w-full object-cover ${className}`} style={{ height }} />;
}

function Extras({ item }) {
  return (
    <>
      <Tape index={item.tape} />
      <Pin color={item.pin} />
    </>
  );
}

function Polaroid({ item }) {
  return (
    <div className="wall-shadow bg-[#fffdf9] px-[9px] pt-[9px]" style={{ width: item.w }}>
      <Img src={item.src} height={item.h ?? item.w - 18} />
      <div className="font-hand h-[38px] text-center text-[19px] leading-[38px] text-[#3a2f28]">{item.caption}</div>
      <Extras item={item} />
    </div>
  );
}

function Print({ item }) {
  return (
    <div className="wall-shadow bg-white p-1.5" style={{ width: item.w }}>
      <Img src={item.src} height={item.h - 12} />
      <Extras item={item} />
    </div>
  );
}

function Note({ item }) {
  return (
    <div
      className="wall-shadow font-hand flex items-center justify-center p-3.5 text-center leading-[1.05] text-[#3a2f28]"
      style={{ width: item.w, height: item.h, background: item.bg, fontSize: item.size }}
    >
      <p>
        {item.text.map((line) => (
          <span key={line} className="block">
            {line}
          </span>
        ))}
      </p>
      <Extras item={item} />
    </div>
  );
}

const TICKETS = [
  { label: 'Cinema', color: '#d9675a', x: 0, y: 0, r: -2 },
  { label: 'Concert', color: '#4f8a83', x: 6, y: 44, r: 2 },
  { label: 'Museum', color: '#e0a43c', x: 0, y: 88, r: -1 },
];

function Tickets() {
  return (
    <div className="relative h-[124px] w-[136px]">
      {TICKETS.map((t) => (
        <div
          key={t.label}
          className="wall-ticket absolute flex h-[34px] w-[130px] items-center justify-center"
          style={{ left: t.x, top: t.y, rotate: `${t.r}deg`, background: t.color }}
        >
          <span className="border border-dashed border-white/60 px-3 py-[5px] text-[11px] font-semibold tracking-[0.2em] text-white uppercase">
            {t.label}
          </span>
        </div>
      ))}
    </div>
  );
}

/** A child's crayon drawing on a sheet of paper. */
function Drawing({ item }) {
  return (
    <div className="wall-shadow bg-[#fffefb] p-1.5" style={{ width: item.w, height: item.h }}>
      <svg viewBox="0 0 120 100" preserveAspectRatio="none" className="size-full" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="98" cy="20" r="10" fill="#f6c445" />
        <path d="M98 3v-2M98 39v-2M115 20h2M79 20h2M110 8l2-2M84 34l-2 2M110 32l2 2M86 8l-2-2" stroke="#f0a92b" strokeWidth="2.4" />
        <path d="M14 58 L38 36 L62 58" stroke="#d9473a" strokeWidth="3.2" />
        <path d="M19 56 V84 H57 V56" stroke="#3f6fb3" strokeWidth="3" />
        <path d="M33 84 V70 H43 V84" stroke="#8a5a36" strokeWidth="2.6" />
        <circle cx="76" cy="60" r="5" stroke="#3a2f28" strokeWidth="2.2" />
        <path d="M76 65 V77 M76 77 L71 86 M76 77 L81 86 M68 70 H84" stroke="#3a2f28" strokeWidth="2.2" />
        <circle cx="94" cy="66" r="4" stroke="#e4502a" strokeWidth="2.2" />
        <path d="M94 70 V79 M94 79 L90 86 M94 79 L98 86 M88 73 H100" stroke="#e4502a" strokeWidth="2.2" />
        <path d="M4 91 C20 88 34 93 50 90 C68 87 86 93 116 89" stroke="#5a9a4a" strokeWidth="3" />
      </svg>
      <Extras item={item} />
    </div>
  );
}

/**
 * A die-cut sticker stuck on an item's corner: a pill with a short phrase,
 * or a plain heart.
 */
function Sticker({ sticker }) {
  if (!sticker) return null;
  const { kind = 'pill', text, color = '#e4502a', corner = 'br', tilt = -10, size = 44 } = sticker;
  const place = {
    br: { right: -14, bottom: -12 },
    bl: { left: -14, bottom: -12 },
    tr: { right: -14, top: -12 },
    tl: { left: -14, top: -12 },
  }[corner];
  const base = 'wall-sticker absolute z-[3] grid place-items-center text-center font-hand font-bold leading-[0.95] text-white';
  if (kind === 'heart') {
    const d = 'M24 42 C10 32 3 24 3 15 C3 8.5 8 4 14 4 C18.5 4 22 6.5 24 10 C26 6.5 29.5 4 34 4 C40 4 45 8.5 45 15 C45 24 38 32 24 42 Z';
    return (
      <svg viewBox="0 0 48 46" className="wall-sticker absolute z-[3]" style={{ ...place, width: size * 1.05, height: size, rotate: `${tilt}deg` }}>
        <path d={d} fill={color} stroke="#fff" strokeWidth="4" strokeLinejoin="round" paintOrder="stroke" />
      </svg>
    );
  }
  return (
    <span className={`${base} rounded-full px-3 py-1.5 text-[17px] whitespace-nowrap`} style={{ ...place, background: color, rotate: `${tilt}deg` }}>
      {text}
    </span>
  );
}

const VIEWS = { polaroid: Polaroid, print: Print, note: Note, tickets: Tickets, drawing: Drawing };

/** One decorative item pinned to the landing-page wall. */
export function WallItem({ item }) {
  const View = VIEWS[item.type];
  return (
    <div className="absolute" style={{ left: item.x, top: item.y }}>
      <div className="relative">
        <View item={item} />
        <Sticker sticker={item.sticker} />
      </div>
    </div>
  );
}
