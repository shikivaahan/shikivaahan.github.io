// One acoustic crossing takes one second. Pressure and speed amplitudes
// are in units of 100 kPa and 0.1 m/s respectively.
export const duration = 12;
export const targetDrag = 0.2;

export function exactPressure(w: number, drag: number, t: number) {
  const frequency = Math.sqrt(w * w - drag * drag / 4);
  return (w / frequency) * Math.exp(-drag * t / 2) * Math.sin(frequency * t);
}

export function simulate(cells: number, courant: number, drag: number, harmonic: number) {
  const w = harmonic * Math.PI / 2;
  const dt = courant / cells;
  const steps = duration / dt;
  const pressure = new Float64Array(steps + 1);
  const velocity = new Float64Array(steps + 1);
  velocity[0] = 1;

  // Linear interpolation of the two travelling waves preserves the sine
  // and cosine shapes. Evolve only their amplitudes, with half a drag
  // step on either side of transport.
  const a = 1 - courant + courant * Math.cos(w / cells);
  const b = courant * Math.sin(w / cells);
  const half = Math.exp(-drag * dt / 2);
  for (let i = 0; i < steps; i++) {
    const u = velocity[i] * half;
    pressure[i + 1] = a * pressure[i] + b * u;
    velocity[i + 1] = half * (a * u - b * pressure[i]);
  }

  // Same physical sample times on every available mesh, including both ends.
  function rms(referenceDrag: number) {
    let squared = 0;
    for (let j = 0; j <= duration * 8; j++) {
      const t = j / 8;
      squared += (pressure[t / dt] - exactPressure(w, referenceDrag, t)) ** 2;
    }
    return 100 * Math.sqrt(squared / (duration * 8 + 1));
  }
  return { pressure, velocity, w, dt, modelError: rms(drag), targetError: rms(targetDrag) };
}
