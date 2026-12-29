export const distance = (k: number) => 0.99 ** k * Math.hypot(k, 1);
const q = 0.99 ** 2,
  b = 1 - q;
export const tail = (k: number) =>
  q ** k * ((k * k + 1) / b + (2 * k * q) / b ** 2 + (q * (1 + q)) / b ** 3);
export function work(angle: number) {
  const s = Math.sin((angle * Math.PI) / 180);
  return s ** 3 - s;
}
export const factor = (n: number, sigma: number) =>
  1 - 4 * sigma * Math.cos(Math.PI / (2 * n)) ** 2;
export const pressure = (mm: number, angle: number) =>
  ((789 * 9.81 * mm) / 1000) * Math.sin((angle * Math.PI) / 180);
