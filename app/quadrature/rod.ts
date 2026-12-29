// One explicit step with Δt = r h². Accumulate h K u at shared vertices
// before dividing by the assembled diagonal M/h. Both ends stay cold.
export function advance(u: Float64Array, w: number, r: number) {
  const next = new Float64Array(u.length);
  for (let i = 0; i < u.length - 1; i += 2) {
    const left = u[i], middle = u[i + 1], right = u[i + 2];
    const slope = right - left;
    const bend = left - 2 * middle + right;
    next[i] += 4 * w * bend - slope;
    next[i + 1] = -8 * w * bend;
    next[i + 2] += 4 * w * bend + slope;
  }
  for (let i = 1; i < u.length - 1; i++) {
    next[i] = u[i] - (r * next[i]) / (i % 2 ? 1 - w : w);
  }
  next[0] = next[u.length - 1] = 0;
  return next;
}

export function profile(n: number, w: number, r: number, steps: number) {
  let u = new Float64Array(2 * n + 1);
  for (let i = 1; i < 2 * n; i++) {
    u[i] = Math.sin((Math.PI * i) / (2 * n)) * (i % 2 ? 1.005 : 0.995);
  }
  for (let k = 0; k < steps; k++) u = advance(u, w, r);
  return u;
}
