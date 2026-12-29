// Units: the reference semi-major axis and its inverse mean motion; μ = 1.
// Both tracks start at periapsis on +x and run counterclockwise.
export function timedPoint(a: number, e: number, time: number) {
  const mean = time / a ** 1.5;
  let E = mean;
  for (let i = 0; i < 10; i++) {
    const step = (E - e * Math.sin(E) - mean) / (1 - e * Math.cos(E));
    E -= step;
    if (Math.abs(step) < 1e-14) break;
  }
  const x = a * (Math.cos(E) - e);
  const y = a * Math.sqrt(1 - e * e) * Math.sin(E);
  const radius = Math.hypot(x, y);
  return { x, y, radius, ux: x / radius, uy: y / radius };
}

function assignedPoint(a: number, e: number, angle: number) {
  const ux = Math.cos(angle), uy = Math.sin(angle);
  const radius = a * (1 - e * e) / (1 + e * ux);
  return { x: radius * ux, y: radius * uy, radius, ux, uy };
}

// A fractional index traces the path between exposures. Only integers
// are observations. Equal angles interpolate a rule, not a flight.
export function sample(a: number, e: number, timed: boolean, index: number) {
  return timed ? timedPoint(a, e, index * 48 * Math.PI / 180)
    : assignedPoint(a, e, index * Math.PI / 5);
}

// Same generated observations as experiments/shape/fit.py, not course data.
const observations = Array.from({ length: 10 }, (_, i) => sample(1, 0.2, true, i));

export function compare(a: number, e: number, timed: boolean) {
  let sum = 0;
  const rows = observations.map((observed, i) => {
    const point = sample(a, e, timed, i);
    const dx = point.ux - observed.ux, dy = point.uy - observed.uy;
    sum += dx * dx + dy * dy;
    return { ...point, observed, gap: Math.hypot(dx, dy) };
  });
  return { rows, rms: Math.sqrt(sum / rows.length) };
}

type Direction = Pick<ReturnType<typeof timedPoint>, "ux" | "uy" | "radius">;

export function project(point: Direction, fraction: number) {
  const radius = (1 - fraction) * point.radius + fraction;
  return { x: radius * point.ux, y: radius * point.uy, radius };
}

// Eliminate the intercept by centring. The two orders used here both
// supply well-separated directions from the third reading onwards.
export function fitRadii(points: readonly Direction[]) {
  if (points.length < 3) return null;
  let x = 0, y = 0, z = 0;
  for (const p of points) {
    x += p.ux;
    y += p.uy;
    z += 1 / p.radius;
  }
  x /= points.length;
  y /= points.length;
  z /= points.length;

  let xx = 0, xy = 0, yy = 0, xz = 0, yz = 0;
  for (const p of points) {
    const u = p.ux - x, v = p.uy - y, w = 1 / p.radius - z;
    xx += u * u;
    xy += u * v;
    yy += v * v;
    xz += u * w;
    yz += v * w;
  }
  const det = xx * yy - xy * xy;
  if (det <= 0) return null;
  const d = (xz * yy - yz * xy) / det, g = (yz * xx - xz * xy) / det;
  const c = z - d * x - g * y;
  const amplitude = Math.hypot(d, g);
  const e = amplitude / c;
  return { c, d, g, amplitude, e, a: 1 / (c * (1 - e * e)), omega: Math.atan2(g, d) };
}

export function readings(shuffled: boolean, errorPercent: number) {
  const order = shuffled ? [0, 5, 3, 9, 8, 2, 4, 7, 6, 1] : [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
  return order.map(i => {
    const { ux, uy, radius } = observations[i];
    return {
      row: i + 1, ux, uy,
      theta: (Math.atan2(uy, ux) + 2 * Math.PI) % (2 * Math.PI),
      radius: i === 0 ? radius * (1 + errorPercent / 100) : radius,
    };
  });
}
