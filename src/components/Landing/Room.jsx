/**
 * The cozy living room in front of the photo wall: a wooden floor, a red-orange
 * couch (the logo color) under the gallery wall, and a sideboard with a lamp.
 * Decorative only.
 *
 * The furniture is drawn in a fixed 1000-unit scene and scaled with `scale`,
 * so it keeps its proportions on every screen size. `couchX` is the couch's
 * center in pixels; `sideboardX` is the sideboard's left edge in pixels, or
 * null to leave the sideboard out (smaller screens).
 */
export function Room({ scale, couchX, sideboardX }) {
  return (
    <div
      aria-hidden
      className="room pointer-events-none absolute inset-0 select-none"
      style={{ '--room-scale': scale, '--couch-x': `${couchX}px`, '--sideboard-x': `${sideboardX ?? 0}px` }}
    >
      <div className="room-baseboard" />
      <div className="room-floor" />

      <div className="room-scene">
        {/* Couch, centered under the gallery wall. */}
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

      {/* Sideboard with a lamp, books and a plant, left of the couch on wide screens. */}
      {sideboardX != null && (
      <div className="sideboard">
        <div className="sideboard-glow" />
        <div className="sideboard-body" />
        <div className="sideboard-leg" style={{ left: 24 }} />
        <div className="sideboard-leg" style={{ right: 24 }} />
        <div className="sideboard-lamp-base" />
        <div className="sideboard-lamp-shade" />
        <div className="sideboard-books" />
        {/* Potted plant on the right end of the sideboard. */}
        <div className="plant">
          <div className="plant-leaf" style={{ transform: 'rotate(-48deg)' }} />
          <div className="plant-leaf" style={{ transform: 'rotate(-22deg)', height: 150 }} />
          <div className="plant-leaf" style={{ transform: 'rotate(4deg)', height: 170 }} />
          <div className="plant-leaf" style={{ transform: 'rotate(28deg)', height: 145 }} />
          <div className="plant-leaf" style={{ transform: 'rotate(52deg)' }} />
          <div className="plant-pot" />
        </div>
      </div>
      )}
    </div>
  );
}
