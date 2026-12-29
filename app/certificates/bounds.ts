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
