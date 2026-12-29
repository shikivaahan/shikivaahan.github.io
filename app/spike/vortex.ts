// f and its primitive on [-1,1]. Outside the support the primitive is constant.
const f = (s: number) => (1 - s * s) ** 2;
const primitive = (s: number) => s * (1 - s * s * (2 / 3 - s * s / 5));
const energyAtFullWidth = (256 / 315) ** 2 * (256 / 105);

export function project(n: number, a: number) {
  const h = 2 / n;
  const step = h / a;
  const edge = (i: number) => Math.max(-1, Math.min(1, (i * h - 1) / a));
  let norm = 0, gradientNorm = 0;
  const factors = Array.from({ length: n }, (_, i) => {
    const lo = edge(i), hi = edge(i + 1);
    const value = (primitive(hi) - primitive(lo)) / step;
    const slope = (f(hi) - f(lo)) / step;
    norm += h * value ** 2;
    gradientNorm += h * slope ** 2;
    return { value, slope };
  });

  // Separability gives the full 3D sum without constructing n cubed vectors.
  const resolved = norm ** 2 * gradientNorm / a ** 2;
  const layer = factors[Math.floor(n / 2)].value / a;
  let fastest = 0;
  const cells = factors.flatMap((y, j) => factors.map((x, i) => {
    const u = x.value * y.slope * layer;
    const v = -x.slope * y.value * layer;
    const speed = Math.hypot(u, v);
    fastest = Math.max(speed, fastest);
    return { i, j, u, v, speed };
  }));
  return { cells, fastest, resolved, energy: a * energyAtFullWidth };
}
