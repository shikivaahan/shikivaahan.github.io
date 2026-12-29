// Distances in planet orbital radii, time in planet years. Both rates are
// prograde and measured against fixed axes. At t = 0 the moon is sunward.
export const lunar = { radius: 384400 / 149597870.7, turns: 365.25636 / 27.322 };

export function position(t: number, radius: number, turns: number) {
  const theta = 2 * Math.PI * t;
  const phase = theta * turns;
  const px = Math.cos(theta), py = Math.sin(theta);
  const dx = -Math.cos(phase), dy = -Math.sin(phase);
  // Project on the planet's radial and transverse axes. In both close-ups
  // the unit of length is the small radius, even when the drawing changes.
  const radial = px * dx + py * dy;
  const transverse = px * dy - py * dx;
  return {
    px, py, dx, dy, radial, transverse,
    x: px + radius * dx, y: py + radius * dy,
    // Signed velocity along the planet's direction of travel, in planet speeds.
    forward: 1 + turns * radius * radial,
  };
}

export function regime(radius: number, turns: number) {
  const ratio = radius * turns;
  if (Math.abs(ratio - 1) < 1e-12) return "Cusp";
  return ratio > 1 ? "Backward loop" : "No reversal";
}
