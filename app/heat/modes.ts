// Unit rod, 40 intervals and fixed zero endpoints. Preserve the order of
// binary64 operations from experiments/heat/investigate.py, including side.
export function evolve(initial: number[], steps: number, sigma: number, side: number) {
  let u = initial.slice();
  let next = new Array<number>(41).fill(0);
  for (let i = 0; i < steps; i++) {
    for (let j = 1; j < 40; j++) {
      next[j] = u[j] + sigma * (u[j + side] - 2 * u[j] + u[j - side]);
    }
    [u, next] = [next, u];
  }
  return u;
}

export function wave(k: number, sigma: number) {
  // Write cos(kπ/40) as a sine about the quarter turn. The middle
  // mode then cancels exactly when the stencil averages its neighbours.
  const gain = 1 - 2 * sigma * (1 - Math.sin((20 - k) * Math.PI / 40));
  const nodes = Array.from({length:41}, (_, j) => j === 40 ? 0 : Math.sin(Math.PI * k * j / 40));
  return { gain, nodes };
}

export const modes = Array.from({length:11}, (_, i) => i + 29);
const basis = modes.map(k => wave(k,.625).nodes);

export function project(u: number[]) {
  const coeff = basis.map(s => u.reduce((sum, value, j) => sum + value * s[j], 0) / 20);
  const band = u.map((_,j) => coeff.reduce((sum,a,i) => sum + a*basis[i][j], 0));
  const largest = Math.max(...coeff.map(Math.abs));
  const leader = coeff.findIndex(a => Math.abs(a) === largest);
  const single = basis[leader].map(v => coeff[leader] * v);
  return { coeff, band, single, largest, leader };
}

// Remove the carrier (-1)^(j+1) of a near-grid wave and the sign
// reversal on odd steps. This changes signs only, never magnitudes.
export function envelope(values: number[], step: number) {
  return values.map((v, j) => (j + step) % 2 === 0 ? -v : v);
}

export function bandShare(coeff: number[], index: number) {
  return coeff[index] ** 2 / coeff.reduce((sum, a) => sum + a * a, 0);
}
