export const omega = Math.sqrt(4 - 0.125 ** 2);
export const duration = 10;
export const steps = [0.1, 0.0625, 0.05, 0.025, 0.01, 0.005];

function state(x: number, v: number) {
  return { x, v, energy: 2 * x * x + v * v / 2 };
}

export function exact(t: number) {
  const decay = Math.exp(-t / 8);
  const sine = Math.sin(omega * t) / omega;
  return state(2 * decay * (Math.cos(omega * t) + sine / 8), -8 * decay * sine);
}

export function simulate(h: number) {
  const re = 1 - h / 8;
  const im = h * omega;
  const gain = Math.sqrt(1 + h * (4 * h - 0.25));
  const samples = [state(2, 0)];
  const count = Math.round(duration / h);
  for (let n = 0; n < count; n++) {
    const { x, v } = samples[n];
    samples.push(state(x + h * v, v - h * (4 * x + 0.25 * v)));
  }
  return { re, im, gain, samples, count };
}
