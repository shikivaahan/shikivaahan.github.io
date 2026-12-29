const density = 1.2;
const area = 0.1;

export function passage(ratio: number, loss: number, fixed: 'pressure' | 'flow') {
  const resistance = ratio ** -2 + loss;
  const throat = fixed === 'pressure' ? Math.sqrt(480 / (density * resistance)) : 2 / area;
  const head = density * throat ** 2 / 2;
  const pressure = resistance * head;
  const flow = area * throat;
  return { throat, exit: throat / ratio, pressure, recovery: head - pressure, flow, mass: density * flow };
}

// Invert swept volume: one metre of straight floor, then a two-metre linear ramp.
export function section(volume: number, ratio: number) {
  const distance = volume / area;
  if (distance <= 1) return { x: distance, height: 1 };
  const height = Math.sqrt(1 + (ratio - 1) * (distance - 1));
  return { x: 1 + 2 * (distance - 1) / (1 + height), height };
}
