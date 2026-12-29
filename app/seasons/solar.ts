// As in experiments/seasons/peaks.py. Angles in degrees; date in days from June solstice.
export const year = 365.2422;
export const tilt = 23.44;
const rad = Math.PI / 180;
const limit = Math.sin(tilt * rad);
const beam = 1361;

export function declination(day: number) {
  return Math.asin(limit * Math.cos(2 * Math.PI * day / year)) / rad;
}

export function sun(latitude: number, delta: number) {
  const a = Math.sin(latitude * rad) * Math.sin(delta * rad);
  const b = Math.cos(latitude * rad) * Math.cos(delta * rad);
  const H = Math.acos(-a / b);
  return {
    hours: 24 * H / Math.PI,
    mean: beam / Math.PI * (H * a + b * Math.sin(H)),
    noon: beam * (a + b),
    power: (hour: number) => beam * Math.max(0, a + b * Math.cos((hour - 12) * Math.PI / 12)),
  };
}

export function peaks(latitude: number) {
  const p = Math.tan(latitude * rad);
  function slope(delta: number) {
    const y = Math.tan(delta * rad);
    const H = Math.acos(-p * y);
    return p * H - y * Math.sin(H);
  }
  let lo = 0, hi = tilt;
  if (slope(tilt) < 0) {
    for (let i = 0; i < 44; i++) {
      const mid = (lo + hi) / 2;
      if (slope(mid) > 0) lo = mid;
      else hi = mid;
    }
  }
  const offset = (angle: number) => year / (2 * Math.PI) * Math.acos(Math.sin(angle * rad) / limit);
  return { noon: offset(latitude), daily: offset(hi), dip: sun(latitude, hi).mean - sun(latitude, tilt).mean };
}

// Solve tau X' + X = F exactly on each linear segment of the sampled forcing.
// X(end) = decay^n X(start) + X(end | start=0); set X(end) = X(start).
const n = 4096;
const step = year / n;
const angles = Array.from({ length: n }, (_, i) => declination(i * step - year / 2));
export function response(latitude: number, tau: number) {
  const forcing = angles.map(delta => sun(latitude, delta).mean);
  const mean = forcing.reduce((sum, q) => sum + q) / n;
  const decay = Math.exp(-step / tau);
  const ramp = 1 - (1 - decay) * tau / step;
  const values = new Float64Array(n);
  let x = 0;
  for (let i = 0; i < n; i++) {
    values[i] = (1 - decay) * (forcing[i] - mean) + ramp * (forcing[(i + 1) % n] - forcing[i]);
    x = decay * x + values[i];
  }
  x /= 1 - Math.exp(-year / tau);
  const maxima: number[] = [];
  for (let i = 0; i < n; i++) {
    const next = decay * x + values[i];
    values[i] = x;
    const before = forcing[i] - mean - x;
    const after = forcing[(i + 1) % n] - mean - next;
    if (before > 0 && after <= 0) maxima.push((i + before / (before - after)) * step - year / 2);
    x = next;
  }
  return { values, maxima, mean };
}
