// One second. The first walk has both D = 0.5 m²/s and v = 2 m/s.
export function walk(h: number, keepSpeed: boolean) {
  const n = keepSpeed ? 2 / h : 2 / (h * h);
  let mass = 4 ** -n; // all-right path; maximum n here is 128
  let tail = 0;
  const points = Array.from({ length: 2 * n + 1 }, (_, k) => {
    const point = { x: (n - k) * h, mass };
    if (point.x >= 4) tail += mass;
    mass *= (2 * n - k) / (k + 1);
    return point;
  });
  return { n, points, tail, width: h * Math.sqrt(n / 2), reach: n * h };
}

// x and distance travelled are in wavelengths. Choose Dk²t = 1 at half a wavelength.
export function stripes(x: number, travel: number) {
  const left = Math.cos(2 * Math.PI * (x + travel)) / 2;
  const right = Math.cos(2 * Math.PI * (x - travel)) / 2;
  const diffusion = Math.cos(2 * Math.PI * x) * Math.exp(-2 * travel);
  return { left, right, sum: left + right, diffusion };
}
