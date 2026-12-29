// Legendre recurrence and Newton iteration. Compute one half and reflect
// the nodes so reversing the loop uses precisely the same node-weight pairs.
function node(n: number, i: number) {
  let x = Math.cos(Math.PI * (i + 0.75) / (n + 0.5));
  for (let j = 0; j < 12; j++) {
    let prev = 0, p = 1;
    for (let k = 1; k <= n; k++) {
      [prev, p] = [p, ((2 * k - 1) * x * p - (k - 1) * prev) / k];
    }
    const derivative = n * (prev - x * p) / (1 - x * x);
    const correction = p / derivative;
    if (Math.abs(correction) < Number.EPSILON) {
      // Width is half the standard weight: the diagram has unit area scale.
      return { x, width: 1 / ((1 - x * x) * derivative ** 2) };
    }
    x -= correction;
  }
  throw new Error('Legendre root did not converge');
}

export function samples(n: number, reverse: boolean) {
  const half = Array.from({ length: Math.ceil(n / 2) }, (_, i) => node(n, i));
  let prefix = 0, progress = 0, correct = 0, altered = 0;
  const cells = Array.from({ length: n }, (_, i) => {
    const index = reverse ? n - i - 1 : i;
    const { x, width } = half[Math.min(index, n - index - 1)];
    const angle = (1 + (index < n / 2 ? -x : x)) * Math.PI / 2;
    prefix += 2 * width * angle;
    const start = progress;
    progress += width;
    const direct = Math.cos(angle), running = Math.cos(prefix);
    correct += width * direct;
    altered += width * running;
    return { start, width, angle, prefix, direct, running };
  });
  return { cells, correct, altered };
}
