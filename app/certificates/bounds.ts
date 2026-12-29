// All radii are in units of D. t subtracts a fraction of 1.5 times
// the line error from the slope error. These are bounds, not samples.
export function projection(e: number, radius: number, rounding: number, t: number) {
  const p = radius + 2 * e;
  const w = 1.5 * p + rounding;
  const shear = 1.5 * t;
  return {
    p, w, shear,
    independent: w + shear * p,
    shared: rounding + (1.5 - shear) * p,
  };
}

// z and e in D units. Retain the binary64 calculation separately from
// the interval arithmetic: neither the bound nor e enters the program.
export function handoff(z: number, e: number, radius: number) {
  const D = 2 ** -50;
  const stored = z * D;
  const line = ((1 - 1) + ((1 + 1) + 2) * stored) * .5;
  const slope = line * 1.5;
  const { p, w } = projection(e, radius, 1, 0);
  const center = slope / D;
  return {
    rows: [
      { name: 'Input x', center: z, width: e },
      { name: 'Line at z', center: line / D, width: radius },
      { name: 'Line at x', center: line / D, width: p },
      { name: 'Scale × 1.5', center: center, width: 1.5 * p },
      { name: 'Slope at x', center: center, width: w },
    ],
    within: w <= 8,
    sign: center > w ? 'positive' : center < -w ? 'negative' : 'undecided',
  };
}
