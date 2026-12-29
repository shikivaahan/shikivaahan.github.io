export function residual(x: number) {
  return x ** 3 - 2 * x + 2;
}

function derivative(x: number) {
  return 3 * x * x - 2;
}

export function ordinate(x: number, minimise: boolean) {
  return minimise ? residual(x) * derivative(x) : residual(x);
}

// Five full steps, for the nonsingular starting cases in the figure.
export function trace(start: number, minimise: boolean) {
  const points = [];
  let x = start;
  for (let i = 0; i <= 5; i++) {
    const y = ordinate(x, minimise);
    points.push({ x, y, f: residual(x) });
    if (i === 5) break;
    const d = derivative(x);
    const slope = minimise ? d * d + residual(x) * 6 * x : d;
    x -= y / slope;
  }
  return points;
}
