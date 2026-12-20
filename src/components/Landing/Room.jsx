import { useRef, useState } from 'react';

/** How far (in scene units) the bead must be pulled down to switch the lamp. */
const PULL_TO_SWITCH = 24;
/** The longest the cord stretches while being pulled. */
const MAX_PULL = 60;

/**
 * The cozy living room in front of the photo wall: a wooden floor, a red-orange couch (the logo color)
 * in the left corner and a sideboard with a lamp.
 *
 * The furniture is drawn in a fixed 1000-unit scene and scaled with `scale`,
 * so it keeps its proportions on every screen size.
 *
 * The lamp is the switch between light and dark mode: it has a pull cord
 * with a softly pulsing bead. Clicking the lamp, or pulling the bead down,
 * switches it on (dark room, lamp lighting the wall) or off (daylight).
 * Everything else is decorative.
 */
export function Room({ scale, lampOn, onToggleLamp }) {
  const lamp = useLampPull(onToggleLamp);
  return (
    <div className="room pointer-events-none absolute inset-0 select-none" style={{ '--room-scale': scale }}>
      <div aria-hidden className="room-baseboard" />
      <div aria-hidden className="room-floor" />

      <div aria-hidden className="room-scene">
        {/* Couch, tucked into the left corner. */}
        <div className="couch-shadow" />
        <div className="couch-leg" style={{ left: 90 }} />
        <div className="couch-leg" style={{ left: 492 }} />
        <div className="couch-leg" style={{ left: 894 }} />
        <div className="couch-back" />
        {/* Three back cushions and three seat cushions: a three-seater. */}
        <div className="couch-back-cushion" style={{ left: 150 }} />
        <div className="couch-back-cushion" style={{ left: 387 }} />
        <div className="couch-back-cushion" style={{ left: 624 }} />
        <div className="couch-seat" style={{ left: 130 }} />
        <div className="couch-seat" style={{ left: 377 }} />
        <div className="couch-seat" style={{ left: 624 }} />
        <div className="couch-skirt" />
        <div className="couch-arm" style={{ left: 40 }} />
        <div className="couch-arm" style={{ left: 830 }} />
      </div>

      {/* Sideboard with a lamp, books and a plant: beside the couch on wide
          screens, in the bottom-right corner when the card is centered. */}
      <div className={`sideboard ${lampOn ? 'lamp-on' : ''}`}>
        {/* At night the whole room goes dark, except where the lamp lights it. */}
        <div aria-hidden className="night-shade" />
        <div aria-hidden className="sideboard-glow" />
        <div aria-hidden className="sideboard-body" />
        <div aria-hidden className="sideboard-leg" style={{ left: 24 }} />
        <div aria-hidden className="sideboard-leg" style={{ right: 24 }} />
        <button
          type="button"
          className={`lamp-switch ${lamp.className}`}
          style={{ '--pull': `${lamp.pull}px` }}
          onClick={lamp.onClick}
          onPointerDown={lamp.onPointerDown}
          onPointerMove={lamp.onPointerMove}
          onPointerUp={lamp.onPointerUp}
          onPointerCancel={lamp.onPointerCancel}
          aria-pressed={lampOn}
          aria-label={lampOn ? 'Turn the lamp off (light mode)' : 'Turn the lamp on (dark mode)'}
        >
          <span className="lamp-light" />
          <span className="sideboard-lamp-base" />
          <span className="sideboard-lamp-shade" />
          {/* Pull cord with a bead: the hint that the lamp can be switched. */}
          <span className="lamp-cord">
            <span className="lamp-bead" />
          </span>
        </button>
        <div aria-hidden className="sideboard-books" />
        {/* A kitty walks along the floor to the lamp, stops under the bead and
            stretches up to paw at it: a playful hint to pull the bead. */}
        <div aria-hidden className="kitty">
          <svg viewBox="0 0 120 90" className="kitty-svg">
            <g className="kitty-body">
              <path className="kitty-tail" d="M26 52 C10 50 6 34 12 20" />
              <rect className="kitty-leg kitty-leg-back" x="28" y="56" width="8" height="22" rx="4" />
              <rect className="kitty-leg kitty-leg-front" x="66" y="56" width="8" height="22" rx="4" />
              <ellipse cx="50" cy="52" rx="30" ry="15" />
              <rect className="kitty-leg kitty-leg-back2" x="38" y="56" width="8" height="22" rx="4" />
              <g className="kitty-head">
                <path d="M74 30 L76 14 L86 25 Z M92 25 L101 14 L102 30 Z" />
                <circle cx="88" cy="36" r="15" />
                <circle className="kitty-eye" cx="95" cy="33" r="2.2" />
                <path className="kitty-nose" d="M101 39 l3 -1 l-1 3 Z" />
              </g>
              <rect className="kitty-leg kitty-leg-front2 kitty-paw" x="74" y="56" width="8" height="22" rx="4" />
            </g>
          </svg>
        </div>
        {/* Potted plant on the right end of the sideboard. */}
        <div aria-hidden className="plant">
          <div className="plant-leaf" style={{ transform: 'rotate(-48deg)' }} />
          <div className="plant-leaf" style={{ transform: 'rotate(-22deg)', height: 150 }} />
          <div className="plant-leaf" style={{ transform: 'rotate(4deg)', height: 170 }} />
          <div className="plant-leaf" style={{ transform: 'rotate(28deg)', height: 145 }} />
          <div className="plant-leaf" style={{ transform: 'rotate(52deg)' }} />
          <div className="plant-pot" />
        </div>
      </div>
    </div>
  );
}

/**
 * Click-or-pull behaviour for the lamp. A click anywhere on the lamp switches
 * it. Grabbing the cord or bead and pulling down stretches the cord; letting
 * go past PULL_TO_SWITCH switches the lamp, and the cord springs back. Every
 * switch also gives the cord a short tug, so a click looks like a pull too.
 */
function useLampPull(onToggle) {
  const drag = useRef(null);
  const skipClick = useRef(false);
  const [pull, setPull] = useState(0);
  const [tugs, setTugs] = useState(0);

  const toggle = () => {
    setTugs((n) => n + 1);
    onToggle();
  };

  return {
    pull,
    className: `${drag.current ? 'lamp-pulling' : ''} ${tugs ? `lamp-tug-${tugs % 2}` : ''}`,
    onClick() {
      if (skipClick.current) {
        skipClick.current = false;
        return;
      }
      toggle();
    },
    onPointerDown(event) {
      if (!event.target.closest('.lamp-cord')) return;
      const box = event.currentTarget.getBoundingClientRect();
      drag.current = { startY: event.clientY, unitsPerPx: 150 / box.height };
      event.currentTarget.setPointerCapture(event.pointerId);
      setPull(0);
    },
    onPointerMove(event) {
      if (!drag.current) return;
      const units = (event.clientY - drag.current.startY) * drag.current.unitsPerPx;
      setPull(Math.max(0, Math.min(MAX_PULL, units)));
    },
    onPointerUp() {
      if (!drag.current) return;
      drag.current = null;
      // A real pull switches here; a plain tap is left to the click handler.
      if (pull >= PULL_TO_SWITCH) {
        skipClick.current = true;
        toggle();
      }
      setPull(0);
    },
    onPointerCancel() {
      drag.current = null;
      setPull(0);
    },
  };
}
