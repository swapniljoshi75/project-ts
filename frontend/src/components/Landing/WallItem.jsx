import { ITEM_SCALE } from './wallItems';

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

/** Framed photos are shown as prints: just a tight white border. */
function Frame({ item }) {
  return <Print item={item} />;
}
function Quote({ item }) {
  return (
    <div className="wall-shadow relative" style={{ width: item.w }}>
      <div
        className="flex flex-col items-center justify-center bg-[#faf7f1] p-4 text-center"
        style={{
          height: item.h,
          background: item.wash ? 'linear-gradient(160deg,#f4dcc9,#f7efe2 55%,#dfe8dc)' : undefined,
        }}
      >
        <p className="font-serif leading-[1.25] text-ink" style={{ fontSize: item.size }}>
          {item.lines.map((line) => (
            <span key={line} className="block">
              {line}
            </span>
          ))}
          {item.emphasis && <em className="block">{item.emphasis}</em>}
        </p>
        {item.byline && <p className="mt-2.5 text-[9.5px] font-medium tracking-[0.18em] text-[#8a7a6c] uppercase">{item.byline}</p>}
      </div>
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

/**
 * A die-cut sticker stuck on an item's corner: a pill with a short phrase,
 * or a plain heart.
 */
function Sticker({ sticker }) {
  if (!sticker) return null;
  const { kind = 'pill', text, color = '#e4502a', corner = 'br', tilt = -10 } = sticker;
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
      <svg viewBox="0 0 48 46" className="wall-sticker absolute z-[3] h-[44px] w-[46px]" style={{ ...place, rotate: `${tilt}deg` }}>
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

const VIEWS = { polaroid: Polaroid, print: Print, frame: Frame, quote: Quote, note: Note };

/** One decorative item pinned to the landing-page wall. */
export function WallItem({ item, delay, hidden }) {
  const View = VIEWS[item.type];
  return (
    <div
      className="absolute origin-top-left transition-opacity duration-500 ease-out"
      style={{ left: item.x, top: item.y, rotate: `${item.rotate}deg`, scale: ITEM_SCALE, opacity: hidden ? 0 : 1 }}
    >
      <div className={delay == null ? 'relative' : 'wall-pop relative'} style={delay == null ? undefined : { animationDelay: `${delay}ms` }}>
        <View item={item} />
        <Sticker sticker={item.sticker} />
      </div>
    </div>
  );
}
