// Lengths in units of the cut length, stress in units of the crack stress at x=1.
export function shear(x: number, radius: number) {
  return 1 / Math.sqrt(x + radius / 2);
}

export function sample(count: number, radius: number) {
  let sum = 0;
  for (let i = 0; i < count; i++) sum += shear((i + 0.5) / count, radius);
  const exact = 2 * (Math.sqrt(1 + radius / 2) - Math.sqrt(radius / 2));
  return { count, peak: shear(0.5 / count, radius), force: sum / count, exact };
}
