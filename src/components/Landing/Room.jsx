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

      {/* Sideboard with a lamp and a sunflower: beside the couch on wide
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
        {/* A small, soft blue plush elephant sitting between the lamp and the sunflower. */}
        <svg aria-hidden className="elephant" viewBox="0 0 100 90">
          {/* Back feet poking out at the sides, then the body. */}
          <ellipse className="elephant-shade" cx="23" cy="79" rx="12" ry="9" />
          <ellipse className="elephant-shade" cx="77" cy="79" rx="12" ry="9" />
          <ellipse cx="50" cy="66" rx="25" ry="21" />
          {/* Chunky front legs. */}
          <rect x="32" y="62" width="16" height="26" rx="8" />
          <rect x="52" y="62" width="16" height="26" rx="8" />
          <path className="elephant-toes" d="M36 85 v-3 M40 86 v-3 M44 85 v-3 M56 85 v-3 M60 86 v-3 M64 85 v-3" />
          {/* The head tilts from side to side; the ears flap, the eyes blink
              now and then, and the curled trunk wiggles. */}
          <g className="elephant-head">
            <g className="elephant-ear elephant-ear-left">
              <circle cx="19" cy="36" r="17" />
              <ellipse className="elephant-ear-inner" cx="16" cy="37" rx="10" ry="12" />
            </g>
            <g className="elephant-ear elephant-ear-right">
              <circle cx="81" cy="36" r="17" />
              <ellipse className="elephant-ear-inner" cx="84" cy="37" rx="10" ry="12" />
            </g>
            <ellipse cx="50" cy="34" rx="25" ry="23" />
            <g className="elephant-eyes">
              <circle className="elephant-eye" cx="40" cy="31" r="2.8" />
              <circle className="elephant-eye" cx="60" cy="31" r="2.8" />
            </g>
            <g className="elephant-trunk-group">
              <path className="elephant-trunk-edge" d="M50 38 C49 48 48 56 54 58 C60 60 63 53 59 50" />
              <path className="elephant-trunk" d="M50 38 C49 48 48 56 54 58 C60 60 63 53 59 50" />
            </g>
          </g>
        </svg>
        {/* Potted sunflower on the right end of the sideboard: in full bloom in
            light mode, closed up and drooping in dark mode. */}
        <div aria-hidden className="plant">
          <svg className="sunflower" viewBox="0 0 90 230">
            {/* The whole flower sways gently, as if in a light breeze. */}
            <g className="sunflower-sway">
            <path className="sunflower-stem" d="M45 184 C42 150 48 125 45 110" />
            <path className="sunflower-leaf sunflower-leaf-left" d="M44 150 C30 136 14 138 6 146 C18 156 32 158 44 150 Z" />
            <path className="sunflower-leaf sunflower-leaf-right" d="M46 122 C60 108 76 110 84 118 C72 128 58 130 46 122 Z" />
            {/* The top of the stem bends with the head when it droops. */}
            <g className="sunflower-droop">
              <path className="sunflower-stem" d="M45 111 C44 96 46 86 45 74" />
            <g className="sunflower-head">
              <g className="sunflower-petals">
                {Array.from({ length: 16 }, (_, i) => (
                  <ellipse key={i} cx="45" cy="47" rx="6.5" ry="15" transform={`rotate(${i * 22.5} 45 66)`} />
                ))}
              </g>
              <circle className="sunflower-center" cx="45" cy="66" r="14" />
              <circle className="sunflower-seeds" cx="45" cy="66" r="9" />
            </g>
            </g>
            </g>
          </svg>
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
