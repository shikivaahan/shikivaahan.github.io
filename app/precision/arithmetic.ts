const f = Math.fround;
export const impulse = 0.5 * 1e-11 * 7500 ** 2 * 2.2 * (2 / 500) * 86400;

export function firstStep(n: number) {
  const decrement = f(impulse / n);
  const spacing = 2 ** -11;
  return {
    request: decrement / spacing,
    stored: (7500 - f(7500 - decrement)) / spacing,
  };
}

export function accumulate(n: number) {
  const increment = f(-impulse / n);
  let naive = 7500,
    hi = 7500,
    lost = 0;
  for (let i = 0; i < n; i++) {
    naive = f(naive + increment);
    const y = f(increment - lost);
    const next = f(hi + y);
    lost = f(f(next - hi) - y);
    hi = next;
  }
  return {
    naive: 7500 - naive,
    compensated: 7500 - hi,
    retained: 7500 - hi + lost,
  };
}
export function separation(e: number) {
  const x = f(2 ** e),
    y = f(x + 1);
  const sum = f(f(x * x) + f(y * y)),
    twice = f(2 * f(x * y));
  return { stored: y - x, direct: f(f(x - y) ** 2), expanded: f(sum - twice) };
}
