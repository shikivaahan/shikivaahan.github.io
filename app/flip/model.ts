export type Vector = [number, number, number];
export type Axis = 'x' | 'y' | 'z';
export const duration = 24;
export const hz = 120;
const degrees = 180 / Math.PI;

// State: body rates followed by the scalar-first body-to-space quaternion.
// For a lamina C = A + B, so two Euler coefficients reduce to -1 and +1.
function derivative([x, y, z, a, b, c, d]: number[], k: number, out: number[]) {
  out[0] = -y*z;
  out[1] = x*z;
  out[2] = -k*x*y;
  out[3] = (-b*x - c*y - d*z)/2;
  out[4] = (a*x + c*z - d*y)/2;
  out[5] = (a*y + d*x - b*z)/2;
  out[6] = (a*z + b*y - c*x)/2;
}

function pose([x, y, z, a, b, c, d]: number[], momentum: number, B: number) {
  const X: Vector = [1-2*(c*c+d*d), 2*(b*c+a*d), 2*(b*d-a*c)];
  const Y: Vector = [2*(b*c-a*d), 1-2*(b*b+d*d), 2*(c*d+a*b)];
  const N: Vector = [2*(b*d+a*c), 2*(c*d-a*b), 1-2*(b*b+c*c)];
  const angle = (cos: number) => degrees*Math.acos(Math.max(-1, Math.min(1, cos)));
  return { X, Y, N, x, y, z, turn: angle(N[2]), brace: angle(B*y/momentum), speed: degrees*Math.hypot(x, y) };
}

export function simulate(massX: number, axis: Axis, error: number) {
  const A = (10-massX)*100/12, B = massX*100/12, C = A+B;
  const state = [axis === 'x' ? 1 : error, axis === 'y' ? 1 : axis === 'x' ? error : 0, axis === 'z' ? 1 : 0, 1, 0, 0, 0];
  const H: Vector = [A*state[0], B*state[1], C*state[2]];
  const magnitude = Math.hypot(...H);
  const k = (B-A)/C;
  const frames = [pose(state, magnitude, B)];
  const [p,q,r,s,tmp] = Array.from({length: 5}, () => new Array<number>(7));
  function stage(from: number[], divisor: number, to: number[]) {
    for (let j=0; j<7; j++) tmp[j] = state[j] + from[j]/divisor;
    derivative(tmp, k, to);
  }
  for (let i=1; i<=duration*hz; i++) {
    derivative(state, k, p);
    stage(p, 2*hz, q);
    stage(q, 2*hz, r);
    stage(r, hz, s);
    for (let j=0; j<7; j++) state[j] += (p[j]+2*q[j]+2*r[j]+s[j])/(6*hz);
    const norm = Math.hypot(state[3], state[4], state[5], state[6]);
    for (let j=3; j<7; j++) state[j] /= norm;
    frames.push(pose(state, magnitude, B));
  }
  const crossing = frames.findIndex(frame => frame.turn >= 90);
  const reversal = frames.findIndex(frame => frame.y < 0);
  return { frames, A, B, C, H, crossing, reversal };
}
