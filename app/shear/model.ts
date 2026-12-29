export function project(k: number, degrees: number) {
  const radians = degrees * Math.PI / 180;
  const x = Math.cos(radians), y = Math.sin(radians);
  const a = { x: x + k * y, y };
  const s = { x: x + k * y / 2, y: y + k * x / 2 };
  const work = x * a.x + y * a.y;
  // At angular offset d from 135°, the work is 1 − (k/2) cos(2d).
  const halfWidth = k > 2 ? Math.acos(2 / k) / 2 : 0;
  return { x, y, a, s, work, halfWidth };
}
