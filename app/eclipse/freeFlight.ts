// Units: initial radius, circular speed and their ratio. In these units
// mu = 1. Unlike lap.ts the optical push changes the path and shadow times.
const radius = 7078136.3;
const limb = 6378136.3 / radius;
const mu = 3.986004418e14;
const turn = 2 * Math.PI;
const timeUnit = Math.sqrt(radius ** 3 / mu);
const steps = 2048;
const dt = turn / steps;
export const optimum = Math.asin(1 / Math.sqrt(3));
export const periodMinutes = timeUnit * turn / 60;

type State = { x: number; y: number; u: number; v: number };
const initial = { x: 1, y: 0, u: 0, v: 1 };
const dark = (s: State) => s.x < 0 && Math.abs(s.y) < limb;

function rk4(s: State, h: number, ax: number, ay: number): State {
  function rate(x: number, y: number, u: number, v: number) {
    const g = (x * x + y * y) ** -1.5;
    return { x: u, y: v, u: ax - g * x, v: ay - g * y };
  }
  const { x, y, u, v } = s;
  const half = h / 2;
  const a = rate(x, y, u, v);
  const b = rate(x + half*a.x, y + half*a.y, u + half*a.u, v + half*a.v);
  const c = rate(x + half*b.x, y + half*b.y, u + half*b.u, v + half*b.v);
  const d = rate(x + h*c.x, y + h*c.y, u + h*c.u, v + h*c.v);
  return {
    x: x + h/6 * (a.x + 2*b.x + 2*c.x + d.x),
    y: y + h/6 * (a.y + 2*b.y + 2*c.y + d.y),
    u: u + h/6 * (a.u + 2*b.u + 2*c.u + d.u),
    v: v + h/6 * (a.v + 2*b.v + 2*c.v + d.v),
  };
}

function measure(s: State) {
  const { x, y, u, v } = s;
  const r = Math.hypot(x, y);
  const a = 1 / (2 / r - u*u - v*v);
  const momentum = x*v - y*u;
  const e = Math.hypot(v*momentum - x/r, -u*momentum - y/r);
  return { x, y, height: (r - 1)*radius, size: (a - 1)*radius, spread: a*e*radius };
}

// One initial period with the mirror deployed, then exactly one period of
// the freely coasting ellipse. The second clock uses its new semi-major axis.
export function flight(tilt: number) {
  const acceleration = 20 * (1361 / 299792458) * Math.cos(tilt) ** 2 * radius ** 2 / mu;
  const ax = -acceleration * Math.cos(tilt), ay = acceleration * Math.sin(tilt);
  function advance(s: State, h: number) {
    const shadow = dark(s);
    const x = shadow ? 0 : ax, y = shadow ? 0 : ay;
    const end = rk4(s, h, x, y);
    if (dark(end) === shadow) return end;
    // Split the discontinuity at contact rather than letting the frame or
    // full integration step choose how much light the sail received.
    let lo = 0, hi = h;
    for (let i = 0; i < 30; i++) {
      const mid = (lo + hi) / 2;
      if (dark(rk4(s, mid, x, y)) === shadow) lo = mid;
      else hi = mid;
    }
    return rk4(rk4(s, hi, x, y), h - hi, ax - x, ay - y);
  }
  const path = [initial];
  for (let i = 0; i < steps; i++) path.push(advance(path[i], dt));
  const cutoff = measure(path[steps]);
  const coastStep = dt * (1 + cutoff.size / radius) ** 1.5;
  for (let i = steps; i < 2*steps; i++) path.push(rk4(path[i], coastStep, 0, 0));

  function at(laps: number) {
    const step = laps * steps;
    const i = Math.floor(step);
    const rest = step - i;
    const state = !rest ? path[i] : i < steps ? advance(path[i], dt * rest) : rk4(path[i], coastStep * rest, 0, 0);
    return { ...measure(state), lit: laps < 1 && !dark(state),
      minutes: timeUnit * (Math.min(laps, 1) * turn + Math.max(0, step - steps) * coastStep) / 60 };
  }
  return { cutoff, at };
}
