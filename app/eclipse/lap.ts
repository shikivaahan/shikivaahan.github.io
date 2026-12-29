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

// A one-newton push to the left, on a prescribed 2 m by 1 m track.
// The distance around it can increase while the work decreases.
export function track(distance: number) {
  const left = Math.min(distance, 2) - Math.max(0, Math.min(distance - 3, 2));
  const down = Math.max(0, Math.min(distance - 2, 1)) - Math.max(0, distance - 5);
  return { left, down, work: left, rate: distance < 2 ? 1 : distance >= 3 && distance < 5 ? -1 : 0 };
}

// Resolve the work that *would* have been done from entry to a point
// inside the eclipse. Left and down are positive distances in the sketch.
export function missing(tilt: number, fraction: number) {
  const angle = (entry + fraction * (exit - entry)) * rad;
  const left = radius * (Math.cos(entry * rad) - Math.cos(angle));
  const down = radius * (Math.sin(entry * rad) - Math.sin(angle));
  const push = acceleration(tilt);
  const horizontal = push * Math.cos(tilt * rad) * left;
  const vertical = -push * Math.sin(tilt * rad) * down;
  return { left, down, horizontal, vertical, total: horizontal + vertical };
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
    const total = work(phase);
    let gained = 0;
    for (const arc of arcs) {
      if (phase <= arc.start) break;
      if (arc.change > 0) {
        gained += phase >= arc.end ? arc.change : total - work(arc.start);
      }
    }
    return {
      dark, litSeconds, projection,
      power: dark ? 0 : push * speed * projection,
      work: total, gained, lost: total - gained, impulse: push * litSeconds,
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
