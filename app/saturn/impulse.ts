const momentum = 10 * 0.1; // kg m² × rad/s
const halfTurn = 15 * Math.PI / 180;
export const vertical = momentum * Math.cos(halfTurn);
export const required = 2 * momentum * Math.sin(halfTurn);

// Fraction of the window spent on EACH linear ramp, 0 ≤ ramp ≤ 1/2.
export function budget(au: number, hours: number, ramp: number, fraction: number) {
  const peak = 2 * 1361 / 299792458 * 100 * 0.1 / (au * au);
  const ceiling = peak * hours * 3600;
  const area = fraction < ramp ? fraction ** 2 / (2 * ramp)
    : fraction > 1 - ramp ? 1 - ramp - (1 - fraction) ** 2 / (2 * ramp)
    : fraction - ramp / 2;
  return { peak, ceiling, delivered: ceiling * area, available: ceiling * (1 - ramp) };
}
