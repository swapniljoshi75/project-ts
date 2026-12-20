import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Eye,
  Grid2x2,
  Image as ImageIcon,
  Lightbulb,
  Minus,
  Moon,
  PaintRoller,
  Plus,
  RotateCcw,
  RotateCw,
  Scan,
  Sofa,
  Sun,
  Sunset,
  Trash2,
  Upload,
} from 'lucide-react';
import { createRoomScene, FLOORS, FRAMES, PAINTS, WALL_TEXTURES, WALLS } from './roomScene';
import { FURNITURE } from './furniture';

const PHOTO_LIBRARY = [
  'family-beach', 'wedding-day', 'friends-jump', 'graduation', 'hiker-lake', 'couple-sunset',
  'kids-laughing', 'campfire', 'baby-first-bite', 'concert', 'dinner-toast', 'heart-hands',
  'kids-meadow', 'golden-hour', 'party', 'mother-son-beach', 'sleeping-baby', 'bike-ride',
];
const photoUrl = (name) => `${import.meta.env.BASE_URL}wall/${name}.jpg`;

const TABS = [
  { id: 'photos', label: 'Photos', icon: ImageIcon },
  { id: 'walls', label: 'Walls', icon: PaintRoller },
  { id: 'floor', label: 'Floor', icon: Grid2x2 },
  { id: 'furniture', label: 'Furniture', icon: Sofa },
  { id: 'lights', label: 'Lights', icon: Lightbulb },
];

const FLOOR_SWATCHES = { oak: '#c79a6b', walnut: '#7a5236', tiles: '#e3ddd3', carpet: '#b8a894' };
const TEXTURE_SWATCHES = {
  brick: 'repeating-linear-gradient(0deg,#b0654a 0 9px,#d8cfc4 9px 11px)',
  panels: 'repeating-linear-gradient(90deg,#a8805c 0 9px,#7a5a3c 9px 10px)',
  stripes: 'repeating-linear-gradient(90deg,#efe6d8 0 8px,#d9c7ae 8px 13px)',
};

/** The 3D room designer: a separate page opened from "Design Your Own Wall". */
export default function DesignRoom() {
  const mountRef = useRef(null);
  const sceneRef = useRef(null);
  const fileRef = useRef(null);
  const [tab, setTab] = useState('photos');
  const [targetWall, setTargetWall] = useState('back');
  const [selection, setSelection] = useState(null);
  const [view, setView] = useState('front');
  const [lighting, setLighting] = useState('day');
  const [lamps, setLamps] = useState(false);
  const [pictureLights, setPictureLights] = useState(false);
  const [floor, setFloor] = useState('oak');

  useEffect(() => {
    const api = createRoomScene(mountRef.current, {
      onSelect: setSelection,
      onWallClick: (id) => {
        if (id === 'floor') setTab('floor');
        else {
          setTargetWall(id);
          setTab((t) => (t === 'photos' ? t : 'walls'));
        }
      },
    });
    sceneRef.current = api;
    return () => api.dispose();
  }, []);

  const scene = () => sceneRef.current;

  const changeView = (v) => {
    setView(v);
    scene().setView(v);
  };
  const changeLighting = (id) => {
    setLighting(id);
    const { lampsOn } = scene().setLighting(id);
    setLamps(lampsOn);
  };

  const onUpload = (e) => {
    // Photos stay on this device: the file is read straight from disk, nothing is uploaded.
    for (const file of e.target.files) scene().addPhoto(URL.createObjectURL(file), { wall: targetWall, size: 1 });
    e.target.value = '';
  };

  return (
    <div className="fixed inset-0 overflow-hidden bg-[#ece4d8]">
      <div ref={mountRef} className="absolute inset-x-0 top-0 bottom-[44vh] md:bottom-0 md:left-[336px]" />

      {/* Top bar */}
      <header className="pointer-events-none absolute inset-x-0 top-0 flex items-center gap-3 p-3 sm:p-4 md:left-[336px]">
        <a href="#/" className="design-chip pointer-events-auto flex h-10 items-center gap-2 rounded-full px-4 text-[13.5px] font-semibold text-ink">
          <ArrowLeft size={16} /> <span className="hidden sm:inline">Back to wall</span>
        </a>
        <div className="design-chip pointer-events-auto hidden h-10 items-center gap-2 rounded-full px-4 lg:flex">
          <span className="font-serif text-[17px] text-ink">Design your room</span>
          <span className="rounded-full bg-[#e4502a]/12 px-2 py-0.5 text-[10.5px] font-bold tracking-wider text-[#c8401f] uppercase">3D demo</span>
        </div>
        <div className="design-chip pointer-events-auto ml-auto flex h-10 items-center rounded-full p-1">
          <SegButton active={view === 'front'} onClick={() => changeView('front')} icon={Scan}>Front view</SegButton>
          <SegButton active={view === 'inside'} onClick={() => changeView('inside')} icon={Eye}>Stand inside</SegButton>
        </div>
      </header>

      {/* Selected item toolbar */}
      {selection && (
        <div className="design-chip rise-in absolute top-[64px] left-1/2 flex w-max max-w-[calc(100vw-24px)] md:max-w-[calc(100vw-360px)] -translate-x-1/2 flex-wrap items-center justify-center gap-1.5 rounded-2xl p-1.5 text-[13px] md:top-auto md:bottom-5 md:left-[calc(50%+168px)]">
          {selection.kind === 'photo' ? (
            <>
              <span className="px-2 font-semibold text-ink">Photo</span>
              <IconBtn label="Smaller" onClick={() => scene().resizeSelected(-1)} disabled={selection.sizeIndex === 0}><Minus size={15} /></IconBtn>
              <IconBtn label="Bigger" onClick={() => scene().resizeSelected(1)} disabled={selection.sizeIndex === 3}><Plus size={15} /></IconBtn>
              <span className="mx-1 h-5 w-px bg-ink/10" />
              {FRAMES.map((f) => (
                <button key={f.id} type="button" onClick={() => scene().setSelectedFrame(f.id)}
                  className={`h-8 rounded-full px-2.5 font-medium transition ${selection.frame === f.id ? 'bg-ink text-white' : 'text-ink-soft hover:bg-ink/5'}`}>
                  {f.label}
                </button>
              ))}
            </>
          ) : (
            <>
              <span className="px-2 font-semibold text-ink">{selection.label}</span>
              <IconBtn label="Turn left" onClick={() => scene().rotateSelected(-1)}><RotateCcw size={15} /></IconBtn>
              <IconBtn label="Turn right" onClick={() => scene().rotateSelected(1)}><RotateCw size={15} /></IconBtn>
              {selection.colors && <span className="mx-1 h-5 w-px bg-ink/10" />}
              {selection.colors?.map((c) => (
                <button key={c} type="button" aria-label={`Color ${c}`} onClick={() => scene().setSelectedColor(c)}
                  className={`size-6 rounded-full ring-offset-2 transition ${selection.color === c ? 'ring-2 ring-ink' : 'ring-1 ring-black/10'}`} style={{ background: c }} />
              ))}
            </>
          )}
          <span className="mx-1 h-5 w-px bg-ink/10" />
          <IconBtn label="Remove" onClick={() => scene().deleteSelected()} danger><Trash2 size={15} /></IconBtn>
        </div>
      )}

      {/* Decorating panel: a sidebar on desktop, a bottom sheet on phones */}
      <aside className="design-panel absolute inset-x-0 bottom-0 flex h-[44vh] flex-col md:inset-y-0 md:right-auto md:left-0 md:h-auto md:w-[336px]">
        <div className="hidden px-6 pt-6 pb-2 md:block">
          <h1 className="font-serif text-[26px] leading-tight text-ink">Design your room</h1>
          <p className="mt-1 text-[13px] leading-relaxed text-ink-soft">
            Drag to look around. Drag photos along the walls and furniture across the floor.
          </p>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 pt-3 md:px-5 md:pt-3">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button key={id} type="button" onClick={() => setTab(id)}
              className={`flex shrink-0 flex-col items-center gap-1 rounded-xl px-3 py-2 text-[11.5px] font-semibold transition md:flex-1 md:px-1 ${tab === id ? 'bg-ink text-white' : 'text-ink-soft hover:bg-ink/5'}`}>
              <Icon size={17} /> {label}
            </button>
          ))}
        </nav>

        <div className="flex-1 overflow-y-auto px-4 pt-4 pb-6 md:px-6">
          {tab === 'photos' && (
            <>
              <WallPicker value={targetWall} onChange={setTargetWall} label="Hang on" />
              <button type="button" onClick={() => fileRef.current.click()}
                className="intro-cta mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-full text-[14px] font-semibold text-white">
                <Upload size={16} /> Add your own photo
              </button>
              <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={onUpload} />
              <p className="mt-2 text-center text-[11.5px] text-ink-soft">Your photo stays on this device. This demo doesn't save it yet.</p>
              <SectionTitle>Or pick a moment</SectionTitle>
              <div className="grid grid-cols-4 gap-2 sm:grid-cols-6 md:grid-cols-3">
                {PHOTO_LIBRARY.map((name) => (
                  <button key={name} type="button" onClick={() => scene().addPhoto(photoUrl(name), { wall: targetWall, size: 1 })}
                    className="aspect-square overflow-hidden rounded-lg ring-1 ring-black/5 transition hover:scale-[1.04] hover:shadow-md">
                    <img src={photoUrl(name)} alt="" loading="lazy" className="size-full object-cover" />
                  </button>
                ))}
              </div>
            </>
          )}

          {tab === 'walls' && (
            <>
              <WallPicker value={targetWall} onChange={setTargetWall} label="Paint" withAll />
              <SectionTitle>Paint</SectionTitle>
              <div className="grid grid-cols-4 gap-3">
                {PAINTS.map((p) => (
                  <Swatch key={p.id} label={p.label} style={{ background: p.color }} onClick={() => scene().setWallFinish(targetWall, p)} />
                ))}
              </div>
              <SectionTitle>Wall coverings</SectionTitle>
              <div className="grid grid-cols-4 gap-3">
                {WALL_TEXTURES.map((t) => (
                  <Swatch key={t.id} label={t.label} style={{ background: TEXTURE_SWATCHES[t.id] }} onClick={() => scene().setWallFinish(targetWall, { texture: t.id })} />
                ))}
              </div>
              <Hint>Tip: tap a wall in the room to pick it.</Hint>
            </>
          )}

          {tab === 'floor' && (
            <div className="grid grid-cols-4 gap-3">
              {FLOORS.map((f) => (
                <Swatch key={f.id} label={f.label} active={floor === f.id} style={{ background: FLOOR_SWATCHES[f.id] }}
                  onClick={() => { setFloor(f.id); scene().setFloor(f.id); }} />
              ))}
            </div>
          )}

          {tab === 'furniture' && (
            <>
              <div className="grid grid-cols-3 gap-2">
                {Object.entries(FURNITURE).map(([id, f]) => (
                  <button key={id} type="button" onClick={() => scene().addObject(id, { x: (Math.random() - 0.5) * 2, z: 1 })}
                    className="flex min-h-[64px] flex-col items-center justify-center gap-1 rounded-xl bg-white px-2 py-2 text-center text-[12px] font-medium text-ink ring-1 ring-black/5 transition hover:shadow-md">
                    <Plus size={15} className="text-[#e4502a]" /> {f.label}
                  </button>
                ))}
              </div>
              <Hint>Tap a piece to move, turn, recolor or remove it. On a keyboard: R turns it, Delete removes it.</Hint>
            </>
          )}

          {tab === 'lights' && (
            <>
              <SectionTitle first>Time of day</SectionTitle>
              <div className="grid grid-cols-3 gap-2">
                {[['day', 'Day', Sun], ['evening', 'Evening', Sunset], ['night', 'Night', Moon]].map(([id, label, Icon]) => (
                  <button key={id} type="button" onClick={() => changeLighting(id)}
                    className={`flex flex-col items-center gap-1 rounded-xl py-3 text-[12.5px] font-semibold transition ${lighting === id ? 'bg-ink text-white' : 'bg-white text-ink ring-1 ring-black/5 hover:shadow-md'}`}>
                    <Icon size={18} /> {label}
                  </button>
                ))}
              </div>
              <SectionTitle>Lights in the room</SectionTitle>
              <Toggle checked={lamps} onChange={(v) => { setLamps(v); scene().setLamps(v); }} label="Lamps" sub="Floor and table lamps" />
              <Toggle checked={pictureLights} onChange={(v) => { setPictureLights(v); scene().setPictureLights(v); }} label="Picture lights" sub="Spotlights that wash each wall" />
            </>
          )}
        </div>
      </aside>
    </div>
  );
}

function SegButton({ active, onClick, icon: Icon, children }) {
  return (
    <button type="button" onClick={onClick}
      className={`flex h-8 items-center gap-1.5 rounded-full px-3 text-[12.5px] font-semibold transition ${active ? 'bg-ink text-white' : 'text-ink-soft hover:text-ink'}`}>
      <Icon size={14} /> {children}
    </button>
  );
}

function IconBtn({ label, onClick, disabled, danger, children }) {
  return (
    <button type="button" aria-label={label} title={label} onClick={onClick} disabled={disabled}
      className={`grid size-8 place-items-center rounded-full transition disabled:opacity-30 ${danger ? 'text-[#c8401f] hover:bg-[#e4502a]/10' : 'text-ink hover:bg-ink/5'}`}>
      {children}
    </button>
  );
}

function WallPicker({ value, onChange, label, withAll }) {
  const options = withAll ? [{ id: 'all', label: 'All' }, ...WALLS] : WALLS;
  return (
    <div>
      <div className="mb-2 text-[11px] font-bold tracking-[0.14em] text-ink-soft uppercase">{label}</div>
      <div className="flex gap-1 rounded-full bg-ink/5 p-1">
        {options.map((w) => (
          <button key={w.id} type="button" onClick={() => onChange(w.id)}
            className={`h-8 flex-1 rounded-full text-[12.5px] font-semibold transition ${value === w.id ? 'bg-white text-ink shadow-sm' : 'text-ink-soft hover:text-ink'}`}>
            {w.label.replace(' wall', '')}
          </button>
        ))}
      </div>
    </div>
  );
}

function Swatch({ label, style, onClick, active }) {
  return (
    <button type="button" onClick={onClick} className="group flex flex-col items-center gap-1.5 text-[11px] text-ink-soft">
      <span className={`aspect-square w-full rounded-xl shadow-sm ring-offset-2 transition group-hover:scale-[1.05] ${active ? 'ring-2 ring-ink' : 'ring-1 ring-black/10'}`} style={style} />
      <span className="leading-tight">{label}</span>
    </button>
  );
}

function Toggle({ checked, onChange, label, sub }) {
  return (
    <label className="mb-2 flex cursor-pointer items-center gap-3 rounded-xl bg-white px-4 py-3 ring-1 ring-black/5">
      <div className="flex-1">
        <div className="text-[13.5px] font-semibold text-ink">{label}</div>
        <div className="text-[11.5px] text-ink-soft">{sub}</div>
      </div>
      <input type="checkbox" className="peer sr-only" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="relative h-6 w-11 rounded-full bg-ink/15 transition peer-checked:bg-[#e4502a] after:absolute after:top-0.5 after:left-0.5 after:size-5 after:rounded-full after:bg-white after:shadow after:transition peer-checked:after:translate-x-5" />
    </label>
  );
}

const SectionTitle = ({ children, first }) => (
  <div className={`${first ? '' : 'mt-6'} mb-2.5 text-[11px] font-bold tracking-[0.14em] text-ink-soft uppercase`}>{children}</div>
);
const Hint = ({ children }) => <p className="mt-5 rounded-xl bg-ink/[0.04] px-3 py-2.5 text-[12px] leading-relaxed text-ink-soft">{children}</p>;
