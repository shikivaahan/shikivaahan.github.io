// A square, two-sided ideal mirror in a uniform beam. SI; inertial +Z points
// at the source. The quaternion maps body components to inertial components.
export type Vector = [number, number, number];
type Quaternion = [number, number, number, number];
type State = { r: Vector; v: Vector; q: Quaternion; omega: Vector };
export type Setup = { offset: number; rpm: number; shutter: boolean };
export const duration = 480;
export const cutoff = 300;
const area = 4, mass = 1, transverse = 1 / 3;
const headOn = 2 * (1361 / 299792458) * area;
const tilt = Math.asin(1 / Math.sqrt(3));

export function add(a: Vector, b: Vector, scale = 1): Vector {
  return [a[0] + scale*b[0], a[1] + scale*b[1], a[2] + scale*b[2]];
}

function axes([w, x, y, z]: Quaternion) {
  // The RK trial quaternions are not unit length. Normalise the rotation,
  // not the trial state used by the quaternion differential equation.
  const k = 2 / (w*w+x*x+y*y+z*z);
  const u: Vector = [1-k*(y*y+z*z), k*(x*y+w*z), k*(x*z-w*y)];
  const across: Vector = [k*(x*y-w*z), 1-k*(x*x+z*z), k*(y*z+w*x)];
  const n: Vector = [k*(x*z+w*y), k*(y*z-w*x), 1-k*(x*x+y*y)];
  return { u, across, n };
}

function load(q: Quaternion, offset: number, lit: boolean) {
  const { u, across, n } = axes(q);
  const c = n[2];
  const normalForce = lit ? -headOn * c * Math.abs(c) : 0;
  const force: Vector = [n[0]*normalForce, n[1]*normalForce, c*normalForce];
  // In body axes, (offset,0,0) cross (0,0,normalForce).
  return { u, across, n, force, torque: -offset * normalForce, projected: area*Math.abs(c) };
}

function rate(s: State, offset: number, lit: boolean): State {
  const { force, torque } = load(s.q, offset, lit);
  const [w, x, y, z] = s.q;
  const [a, b, c] = s.omega;
  // Euler's equations for principal moments (I, I, 2I).
  return {
    r: s.v,
    v: [force[0]/mass, force[1]/mass, force[2]/mass],
    omega: [-b*c, torque/transverse + a*c, 0],
    q: [-(x*a+y*b+z*c)/2, (w*a+y*c-z*b)/2, (w*b+z*a-x*c)/2, (w*c+x*b-y*a)/2],
  };
}

function shift(s: State, k: State, h: number): State {
  const [w, x, y, z] = s.q;
  return {
    r: add(s.r, k.r, h), v: add(s.v, k.v, h), omega: add(s.omega, k.omega, h),
    q: [w+h*k.q[0], x+h*k.q[1], y+h*k.q[2], z+h*k.q[3]],
  };
}

function advance(s: State, offset: number, lit: boolean, h: number): State {
  const a = rate(s, offset, lit);
  const b = rate(shift(s, a, h/2), offset, lit);
  const c = rate(shift(s, b, h/2), offset, lit);
  const d = rate(shift(s, c, h), offset, lit);
  const next = shift(shift(shift(shift(s, a, h/6), b, h/3), c, h/3), d, h/6);
  const norm = Math.hypot(...next.q);
  for (let i = 0; i < 4; i++) next.q[i] /= norm;
  return next;
}

export function flight({ offset, rpm, shutter }: Setup, substeps = 1) {
  const initial: State = {
    r: [0, 0, 0], v: [0, 0, 0], omega: [0, 0, rpm * Math.PI/30],
    q: [Math.cos(tilt/2), 0, Math.sin(tilt/2), 0],
  };
  const lit = (second: number) => !shutter || second < cutoff;
  const states = [initial];
  for (let second = 0; second < duration; second++) {
    let s = states[second];
    // The last lit interval includes its right endpoint in the RK quadrature.
    for (let j = 0; j < substeps; j++) s = advance(s, offset, lit(second), 1/substeps);
    states.push(s);
  }
  const fixed = load(initial.q, 0, true).force;
  function at(time: number) {
    const i = Math.floor(time);
    const s = time === i ? states[i] : advance(states[i], offset, lit(i), time-i);
    const t = shutter ? Math.min(cutoff, time) : time;
    const reference = add(initial.r, fixed, t * (time - t/2) / mass);
    return { ...s, ...load(s.q, offset, lit(i)), lit: lit(i), reference };
  }
  return { at, states };
}
