export const duration = 8;

// Unit step, zero initial state. No anti-windup: z integrates the actual error.
export function response(gain: number, limit = Infinity) {
  const h = 0.002;
  const clip = (u: number) => Math.min(limit, Math.max(-limit, u));
  const slope = (x: number, z: number) => clip(gain - x + 2 * z) - x;
  const samples = [];
  let x = 0, z = 0, peak = 0;
  for (let i = 0; ; i++) {
    if (i % 10 === 0) {
      const demand = gain - x + 2 * z;
      samples.push({ x, z, demand, applied: clip(demand) });
    }
    peak = Math.max(peak, x);
    if (i === duration / h) break;

    // RK4; evaluate the limiter at every stage, not just at sample times.
    const a = slope(x, z), az = 1 - x;
    const b = slope(x + h * a / 2, z + h * az / 2), bz = az - h * a / 2;
    const c = slope(x + h * b / 2, z + h * bz / 2), cz = az - h * b / 2;
    const d = slope(x + h * c, z + h * cz), dz = az - h * c;
    x += h * (a + 2 * b + 2 * c + d) / 6;
    z += h * (az + 2 * bz + 2 * cz + dz) / 6;
  }
  return { samples, peak };
}
