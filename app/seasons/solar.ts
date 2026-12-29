// As in experiments/seasons/peaks.py. Angles in degrees; date in days from June solstice.
export const year = 365.2422;
export const tilt = 23.44;
const rad = Math.PI / 180;
const limit = Math.sin(tilt * rad);
export const beam = 1361;

// Orthographic view down the north axis: +x towards solar noon, +y down
// the page, +z towards the eye. The position is also the surface normal.
export function fieldAt(latitude: number, hour: number) {
  const h = (hour - 12) * Math.PI / 12;
  const radius = Math.cos(latitude * rad);
  return { x: radius * Math.cos(h), y: -radius * Math.sin(h), z: Math.sin(latitude * rad) };
}

// Orbit viewed from 32° above its plane. The north pole points towards
// the June Sun in the orbital plane and never changes inertial direction.
const elevation = 32 * rad;
export const pole = {
  x: Math.sin(tilt * rad),
  y: -Math.cos(tilt * rad) * Math.cos(elevation),
  z: Math.cos(tilt * rad) * Math.sin(elevation),
};

export function orbit(day: number) {
  const angle = 2 * Math.PI * day / year;
  return {
    x: -Math.cos(angle),
    y: Math.sin(angle) * Math.sin(elevation),
    z: Math.sin(angle) * Math.cos(elevation),
  };
}

export function declination(day: number) {
  return Math.asin(limit * Math.cos(2 * Math.PI * day / year)) / rad;
}

export function sun(latitude: number, delta: number) {
  const a = Math.sin(latitude * rad) * Math.sin(delta * rad);
  const b = Math.cos(latitude * rad) * Math.cos(delta * rad);
  const H = Math.acos(-a / b);
  const incidence = (hour: number) => a + b * Math.cos((hour - 12) * Math.PI / 12);
  return {
    hours: 24 * H / Math.PI,
    mean: beam / Math.PI * (H * a + b * Math.sin(H)),
    noon: beam * (a + b),
    elevation: (hour: number) => Math.asin(Math.min(1, incidence(hour))) / rad,
    power: (hour: number) => beam * Math.max(0, incidence(hour)),
    // Antiderivative from sunrise, clamped at both horizons, in MJ/m².
    energy(hour: number) {
      const h = Math.max(-H, Math.min(H, (hour - 12) * Math.PI / 12));
      return beam * .0036 * 12 / Math.PI * (a * (h + H) + b * (Math.sin(h) + Math.sin(H)));
    },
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

// Include each horizon explicitly: straight segments between uniform samples
// alone can suggest a large gain while both days are still dark.
export function daylightSamples(start: number, end: number, ...days: { hours: number }[]) {
  const times = Array.from({length: 257}, (_, i) => start + (end - start) * i / 256);
  for (const day of days) times.push(12 - day.hours / 2, 12 + day.hours / 2);
  times.sort((a, b) => a - b);
  return { times, fractions: times.map(t => (t - start) / (end - start)) };
}

// Editorial pace, not a model of travel. Hold on either side of the
// transition. The manual control still measures latitude, not seconds.
const stops = [[0,0], [7,13], [10,14], [13,14.36], [15,14.36], [17,14.37], [19,14.37], [25,tilt]];
export const passageSeconds = stops[stops.length - 1][0];

function interpolate(value: number, axis: 0 | 1) {
  const other = 1 - axis;
  for (let i = 1; i < stops.length; i++) {
    const a = stops[i - 1], b = stops[i];
    if (value <= b[axis]) return a[other] + (b[other] - a[other]) * (value - a[axis]) / (b[axis] - a[axis]);
  }
  return stops[stops.length - 1][other];
}

export const north = (fraction: number) => Math.round(interpolate(passageSeconds * fraction, 0) * 100) / 100;
export const atLatitude = (latitude: number) => interpolate(latitude, 1) / passageSeconds;
