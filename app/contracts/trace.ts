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

// A transfer commits at the end of its stroke, not while a value is in flight.
export function snapshot(trace: ReturnType<typeof derivativeTrace>, z: number, shared: boolean, step: number) {
  const d = step < 3 ? null : step < 7 ? trace.numerator : trace.result;
  const coordinate = shared && d !== null ? d : z;
  return { coordinate, d: shared ? coordinate : d, read: step >= 4 ? trace.reload : null };
}
