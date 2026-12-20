/**
 * The cozy living room in front of the photo wall: a wooden floor, a red-orange couch (the logo color)
 * in the left corner and a sideboard with a lamp.
 *
 * The furniture is drawn in a fixed 1000-unit scene and scaled with `scale`,
 * so it keeps its proportions on every screen size.
 *
 * The lamp is the switch between light and dark mode: it has a pull cord
 * with a softly pulsing bead, and clicking the lamp switches it on (dark room,
 * lamp lighting the wall) or off (daylight). Everything else is decorative.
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
        <button
          type="button"
          className="lamp-switch"
          onClick={onToggleLamp}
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
          {/* Handwritten text under the cord's bead that keeps popping, saying what the lamp does. */}
          <span aria-hidden className="lamp-sticker font-hand">
            {lampOn ? 'turn off' : 'turn on'}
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
