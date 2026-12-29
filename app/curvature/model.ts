export function height(x: number, y: number, tilt: number, saddle: boolean) {
  const extra = saddle ? 1.5 * (x * x - y * y) : 0;
  return -x * x - y * y + x * y + extra + tilt * (x + y) * Math.SQRT1_2;
}

export function section(degrees: number, tilt: number, saddle: boolean) {
  const angle = degrees * Math.PI / 180;
  const x = Math.cos(angle), y = Math.sin(angle);
  const slope = tilt * (x + y) * Math.SQRT1_2;
  const second = 2 * height(x, y, 0, saddle);
  return { x, y, slope, second };
}
