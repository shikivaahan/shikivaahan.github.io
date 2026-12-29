// Eigenvalues of the two-amplitude sine reduction. The n-th midpoint
// pattern has no interior vertex component, so is a scalar eigenproblem.
export function rates(n: number, w: number) {
  const d = (16 * w) / (1 - w);
  let slow = d,
    fast = d;
  for (let j = 1; j < n; j++) {
    const theta = (Math.PI * j) / n;
    const a = (8 * w + 2 + (8 * w - 2) * Math.cos(theta)) / w;
    const b = (-16 * w * Math.cos(theta / 2)) / Math.sqrt(w * (1 - w));
    const gap = Math.hypot(a - d, 2 * b);
    slow = Math.min(slow, (a + d - gap) / 2);
    fast = Math.max(fast, (a + d + gap) / 2);
  }
  return { first: slow * n * n, limit: 2 / fast };
}
