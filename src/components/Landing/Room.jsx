/**
 * The cozy living room in front of the photo wall: a wooden floor, a red-orange couch (the logo color)
 * in the left corner and a sideboard with a lamp.
 *
 * The furniture is drawn in a fixed 1000-unit scene and scaled with `scale`,
 * so it keeps its proportions on every screen size.
 *
 * Light and dark mode are switched with a wall switchboard beside the lamp:
 * the lamp is plugged into its socket, and flipping the rocker turns the
 * lamp on (dark mode) or off (light mode). Everything else is decorative.
 */
export function Room({ scale, lampOn, onToggleLamp }) {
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
        {/* The lamp's cable runs along the sideboard to the wall socket. */}
        <svg aria-hidden className="lamp-cable" viewBox="0 0 300 120">
          <path d="M98 114 C150 122 196 116 203 72" />
        </svg>
        <div aria-hidden className="lamp-switch">
          <span className="lamp-light" />
          <span className="sideboard-lamp-base" />
          <span className="sideboard-lamp-shade" />
        </div>
        {/* Wall switchboard: a socket with the lamp's plug, and the switch. */}
        <button
          type="button"
          className="wall-switch"
          onClick={onToggleLamp}
          aria-pressed={lampOn}
          aria-label={lampOn ? 'Turn the lamp off (light mode)' : 'Turn the lamp on (dark mode)'}
        >
          <span className="wall-switch-plate">
            <span className="wall-switch-socket">
              <span className="wall-switch-plug" />
            </span>
            <span className="wall-switch-rocker">
              <span className="wall-switch-dot" />
            </span>
          </span>
        </button>
        <div aria-hidden className="sideboard-books" />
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
