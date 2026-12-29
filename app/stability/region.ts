const r = 0.99, radius = 100;
const q = r ** 2, c = 1 - q;
const a = 1 / c, b = q / c ** 2, d = a + q * (1 + q) / c ** 3;
const determinant = a * d - b * b;
const lambdaMin = 2 * determinant / (a + d + Math.hypot(a - d, 2 * b));
const level = radius ** 2 * lambdaMin;
export const certRadius = Math.sqrt(d * level / determinant);

export function verticalLaunch(k: number) {
  const y = r ** k;
  return { x: k * y, y };
}

// Map the unit circle (u,v) to V = cost by completing the square:
// d(y + bx/d)² + (det P/d)x² = cost.
export function contour(cost: number) {
  const width = Math.sqrt(cost * d / determinant);
  return { width, tilt: -b * width / d, height: Math.sqrt(cost / d) };
}

// A unit shear over k steps has norm at most k+1 by the triangle
// inequality. After the peak of this bound it decreases to zero.
const constraints = [] as { k: number; scale: number; limit: number }[];
for (let k = 0; (k + 1) * r ** k >= 1; k++) {
  const scale = k * k + 1;
  constraints.push({ k, scale, limit: scale * (radius / r ** k) ** 2 });
}

export function section(x: number) {
  // Intersect (x+k*y)^2 + y^2 <= (radius/r^k)^2 for fixed x.
  let low = -radius, high = radius, step = 0;
  for (const { k, scale, limit } of constraints) {
    const root = Math.sqrt(limit - x * x);
    low = Math.max(low, (-k * x - root) / scale);
    const upper = (-k * x + root) / scale;
    if (upper < high) {
      high = upper;
      step = k;
    }
  }
  // The largest level ellipse inside the stop obeys xᵀPx = 100² λmin.
  if (Math.abs(x) > certRadius) return { low, high, step };
  const half = Math.sqrt(Math.max(0, d * level - determinant * x * x)) / d;
  const centre = -b * x / d;
  return { low, high, step, certLow: centre - half, certHigh: centre + half };
}
