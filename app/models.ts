export const distance = (k: number) => 0.99 ** k * Math.hypot(k, 1);
const q = 0.99 ** 2,
  b = 1 - q;
export const tail = (k: number) =>
  q ** k * ((k * k + 1) / b + (2 * k * q) / b ** 2 + (q * (1 + q)) / b ** 3);

// Largest singular value of r^k times the unit k-shear.
export function gain(r: number, k: number) {
  return r ** k * ((Math.hypot(k, 2) + k) / 2);
}

// r in (0,1). The continuous log-gain is concave for positive time.
export function peakStep(r: number) {
  const k = Math.floor(Math.sqrt(Math.max(0, 1 / Math.log(r) ** 2 - 4)));
  return gain(r, k + 1) > gain(r, k) ? k + 1 : k;
}

export function energy(r: number, x: number, y: number) {
  const q = r * r,
    b = 1 - q;
  return (
    (x * x + y * y) / b +
    (2 * x * y * q) / b ** 2 +
    (y * y * q * (1 + q)) / b ** 3
  );
}
