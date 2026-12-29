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

// Same generated observations as experiments/shape/fit.py, not course data.
const observations = Array.from({ length: 10 }, (_, i) => {
  const time = i * 48 * Math.PI / 180;
  return { time, observed: timedPoint(1, 0.2, time) };
});

export function compare(a: number, e: number, timed: boolean) {
  let sum = 0;
  const rows = observations.map(({ time, observed }, i) => {
    const point = timed ? timedPoint(a, e, time) : assignedPoint(a, e, i * Math.PI / 5);
    const dx = point.ux - observed.ux, dy = point.uy - observed.uy;
    sum += dx * dx + dy * dy;
    return { ...point, observed };
  });
  return { rows, rms: Math.sqrt(sum / rows.length) };
}
