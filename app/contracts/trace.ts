// The quadratic specialisation of the two derivative assignments in jacobfd.
// Indices represent caller cells, not byte addresses. P1 is already available.
export function derivativeTrace(z: number, shared: boolean) {
  const polynomial = z * (1.5 * z) - 0.5;
  const memory = [polynomial, z, 0];
  const d = shared ? 1 : 2;
  memory[d] = -2 * memory[1] * memory[0] + 2 * z;
  const numerator = memory[d];
  const reload = memory[1];
  const denominator = 1 - reload * reload;
  memory[d] /= denominator;
  return { polynomial, numerator, reload, denominator, result: memory[d], returnedZ: memory[1] };
}
