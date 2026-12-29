// Prices in pence. Each month contains 100 of C and 100 of D.
export function costs(c: number) {
  const d = 400 - c;
  const pair = 100 * c + 100 * d;
  return {
    d,
    tuesday: 10 * c,
    friday: 10 * d,
    months: [60000 + pair, 80000 + pair, 100000 + pair],
  };
}

// A separate ten-print run, with a bounded error on its total cost.
export function interval(countC: number, measured: number, error: number) {
  const countD = 10 - countC;
  const slope = countC - countD;
  const residual = measured - 400 * countD;
  if (!slope) return Math.abs(residual) <= error ? [0, 400] : null;
  const centre = residual / slope;
  const radius = error / Math.abs(slope);
  const low = Math.max(0, centre - radius);
  const high = Math.min(400, centre + radius);
  return low <= high ? [low, high] : null;
}
