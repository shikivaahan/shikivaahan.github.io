// Strictly increasing knots, one ordinate per knot. c is half the second derivative.
export function pieces(x: number[], y: number[], method: "original" | "natural") {
  const last = x.length - 1;
  const mu = new Float64Array(x.length);
  const c = new Float64Array(x.length); // reduced right side until back substitution
  const secant = (i: number) => (y[i + 1] - y[i]) / (x[i + 1] - x[i]);
  for (let i = 1; i < last; i++) {
    const left = x[i] - x[i - 1], right = x[i + 1] - x[i];
    const alpha = 3 * secant(i) - 3 * secant(i - 1);
    const pivot = method === "original" ? left + right : 2 * (left + right) - left * mu[i - 1];
    mu[i] = (method === "original" ? left : right) / pivot;
    c[i] = (alpha - left * c[i - 1]) / pivot;
  }
  for (let i = last - 1; i > 0; i--) c[i] -= mu[i] * c[i + 1];

  return Array.from({ length: last }, (_, i) => {
    const h = x[i + 1] - x[i];
    const b = secant(i) - h * (c[i + 1] + 2 * c[i]) / 3;
    const d = (c[i + 1] - c[i]) / (3 * h);
    return { a: y[i], b, c: c[i], d, h, endSlope: b + h * (2 * c[i] + 3 * h * d) };
  });
}
