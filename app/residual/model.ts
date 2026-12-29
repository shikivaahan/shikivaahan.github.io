export function product(x: number, a: number, tilted: boolean) {
  return (2 * a - x) * x * (1 - x) * (tilted ? 2 * x : 1);
}

export function areas(a: number, tilted: boolean) {
  const z = 2 * a;
  // Integrate up to the sign change at z, then over the full interval.
  const above = tilted ? z ** 4 * (5 - 3 * z) / 30 : z ** 3 * (2 - z) / 12;
  const net = (a - (tilted ? 0.3 : 0.25)) / 3;
  return { above, below: net - above, net };
}
