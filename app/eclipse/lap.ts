// Prescribed 700 km circle, Sun along +x. SI except for angles in degrees.
export const rad = Math.PI / 180;
const mu = 3.986004418e14;
const earth = 6378136.3;
const radius = earth + 700000;
const speed = Math.sqrt(mu / radius);
const secondsPerDegree = radius * rad / speed;
const halfAngle = Math.asin(earth / radius) / rad;
export const entry = 180 - halfAngle;
export const exit = 180 + halfAngle;

function acceleration(tilt: number) {
  return 2 * (1361 / 299792458) * 10 * Math.cos(tilt * rad) ** 2;
}

export function lap(tilt: number, shadow: boolean) {
  const push = acceleration(tilt);
  // Project displacement from noon onto the constant force. Subtract only
  // the part of the unlit arc that has already been traversed.
  const full = (phase: number) => radius * push *
    (Math.cos(tilt * rad) - Math.cos((phase + tilt) * rad));
  const entryWork = full(entry);
  const omitted = full(exit) - entryWork;
  function work(phase: number) {
    if (!shadow || phase < entry) return full(phase);
    return phase <= exit ? entryWork : full(phase) - omitted;
  }
  function at(phase: number) {
    const dark = shadow && phase >= entry && phase < exit;
    const unlit = shadow ? Math.max(0, Math.min(phase, exit) - entry) : 0;
    const litSeconds = (phase - unlit) * secondsPerDegree;
    const projection = Math.sin((phase + tilt) * rad);
    return {
      dark, litSeconds, projection,
      power: dark ? 0 : push * speed * projection,
      work: work(phase), impulse: push * litSeconds,
    };
  }
  // Split at the exact contacts and zeros of power, not at plot samples.
  const stops = [0, 180 - tilt, 360];
  if (tilt) stops.push(tilt > 0 ? 360 - tilt : -tilt);
  if (shadow) stops.push(entry, exit);
  stops.sort((a, b) => a - b);
  let gains = 0, losses = 0;
  const arcs = stops.slice(1).map((end, i) => {
    const start = stops[i];
    const change = work(end) - work(start);
    gains += Math.max(0, change);
    losses += Math.min(0, change);
    return { start, end, change };
  });
  return { at, work, full, arcs, gains, losses, omitted };
}

// One-period, first-order perturbation, not the actual shape of the track
// used for the work integral. See experiments/eclipse/propagate.py:benchmark.
export function extremes(tilt: number) {
  const L = entry * rad;
  const s = Math.sin(tilt * rad), c = Math.cos(tilt * rad);
  const k = 0.5 * Math.sin(2 * L);
  const factor = radius ** 3 / mu * acceleration(tilt);
  return {
    axis: factor * 4 * earth / radius * s,
    shape: factor * Math.hypot(s * (3 * L + k), c * (3 * L - k)),
  };
}
