// Absolute angles from the downward vertical, followed by canonical momenta.
// All rods are 1 m, all point masses 1 kg. Positive angles point right.
const g = 9.81;
export const seconds = 6;
export const fps = 60;

export function chain(n: number) {
  const lower = new Float64Array(n * n);
  const work = new Float64Array(n);
  const size = 2 * n;
  const trial = new Float64Array(size);
  const stages = Array.from({ length: 4 }, () => new Float64Array(size));

  function rates(state: Float64Array, out = new Float64Array(size)) {
    // M = L Lᵀ. Each row pair shares all bobs from the later link onwards.
    for (let i = 0; i < n; i++) {
      let rhs = state[n + i];
      for (let j = 0; j <= i; j++) {
        let value = (n - i) * Math.cos(state[i] - state[j]);
        for (let k = 0; k < j; k++) value -= lower[i*n+k] * lower[j*n+k];
        if (i === j) {
          lower[i*n+i] = Math.sqrt(value);
          work[i] = rhs / lower[i*n+i];
        } else {
          lower[i*n+j] = value / lower[j*n+j];
          rhs -= lower[i*n+j] * work[j];
        }
      }
    }
    for (let i = n - 1; i >= 0; i--) {
      let rhs = work[i];
      for (let j = i + 1; j < n; j++) rhs -= lower[j*n+i] * out[j];
      out[i] = rhs / lower[i*n+i];
      out[n+i] = -(n - i) * g * Math.sin(state[i]);
    }
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < i; j++) {
        const term = (n - i) * out[i] * out[j] * Math.sin(state[i] - state[j]);
        out[n+i] -= term;
        out[n+j] += term;
      }
    }
    return out;
  }

  function step(state: Float64Array, h: number) {
    const [a, b, c, d] = stages;
    rates(state, a);
    for (let s = 1; s < 4; s++) {
      const dt = s === 3 ? h : h / 2;
      for (let i = 0; i < size; i++) trial[i] = state[i] + dt * stages[s-1][i];
      rates(trial, stages[s]);
    }
    for (let i = 0; i < size; i++) state[i] += h / 6 * (a[i] + 2*b[i] + 2*c[i] + d[i]);
  }
  return { rates, step };
}

export function release(n: number, subdivisions: number) {
  const { rates, step } = chain(n);
  const state = new Float64Array(2 * n).fill(Math.PI / 2, 0, n);
  const velocity = new Float64Array(2 * n);
  const h = 1 / (fps * subdivisions);
  const frames = [];
  let lowestY = 0;
  for (let tick = 0; tick <= seconds * fps; tick++) {
    if (tick) for (let s = 0; s < subdivisions; s++) step(state, h);
    rates(state, velocity);
    let x = 0, y = 0, vx = 0, vy = 0, energy = 0;
    const bobs = [];
    for (let i = 0; i < n; i++) {
      const sin = Math.sin(state[i]), cos = Math.cos(state[i]);
      x += sin;
      y += cos; // screen coordinates, positive downwards
      vx += velocity[i] * cos;
      vy -= velocity[i] * sin;
      energy += (vx*vx + vy*vy) / 2 - g * y;
      lowestY = Math.min(lowestY, y);
      bobs.push({ x, y, omega: velocity[i], p: state[n+i] });
    }
    frames.push({ bobs, energy });
  }
  return { frames, lowestY };
}
