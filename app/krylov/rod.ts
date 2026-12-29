// Unit spacing and conductance. The two boundary temperatures are fixed at zero.
export function apply(v: number[]) {
  return v.map((value, i) => 2 * value - (v[i - 1] ?? 0) - (v[i + 1] ?? 0));
}

function dot(a: number[], b: number[]) {
  return a.reduce((sum, value, i) => sum + value * b[i], 0);
}

// Save the four operations for inspection. The solver itself needs no history.
export function rodSteps() {
  const b = [0, 0, 0, 1, 0, 0, 0];
  let x = Array<number>(b.length).fill(0);
  let r = b;
  let d = r;
  const steps = [];
  let rr = dot(r, r);
  while (rr > 0 && steps.length < b.length) {
    const q = apply(d);
    const alpha = rr / dot(d, q);
    const next = x.map((value, i) => value + alpha * d[i]);
    const residual = r.map((value, i) => value - alpha * q[i]);
    const nextRR = dot(residual, residual);
    steps.push({ x, r, d, q, alpha, next, residual });
    if (nextRR === 0) break;
    const beta = nextRR / rr;
    rr = nextRR;
    d = residual.map((value, i) => value + beta * d[i]);
    x = next;
    r = residual;
  }
  return steps;
}
