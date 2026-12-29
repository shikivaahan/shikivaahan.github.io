const turn = 2 * Math.PI;
export const incidence = Math.PI / 18;
export const kutta = -2 * Math.sin(incidence);

// Speeds in units of U, lengths in units of the circle radius R.
export function tangent(theta: number, spin: number) {
  return -2 * Math.sin(theta - incidence) + spin;
}

// Equal circular arcs. For a zero-mean source sheet the exterior normal
// trace is half the local density, so midpoint collocation is diagonal.
export function solve(count: number) {
  const step = turn / count;
  const sigma = Array.from({ length: count }, (_, i) => -2 * Math.cos(i * step - incidence));
  // Integral of cot((theta - phi)/2)/(4 pi) over one arc, indexed by
  // target minus source. The self term is a symmetric principal value.
  const kernel = sigma.map((_, i) => Math.log(Math.abs(
    Math.sin((i + 0.5) * step / 2) / Math.sin((i - 0.5) * step / 2),
  )) / turn);
  let squares = 0;
  const arcs = sigma.map((density, i) => {
    const theta = i * step;
    let speed = -Math.sin(theta - incidence);
    for (let j = 0; j < count; j++) speed += kernel[(i - j + count) % count] * sigma[j];
    const leak = Math.cos(theta + step / 4 - incidence) + density / 2;
    squares += leak * leak;
    return { theta, speed };
  });
  return { arcs, rms: Math.sqrt(squares / count) };
}

export function pressure(mesh: ReturnType<typeof solve>, spin: number) {
  let lift = 0;
  const samples = mesh.arcs.map(({ theta, speed }) => {
    const velocity = speed + spin;
    const cp = 1 - velocity ** 2;
    lift -= cp * Math.sin(theta - incidence);
    return { theta, velocity, cp };
  });
  return { samples, lift: lift * Math.PI / samples.length };
}

// Circle centred at -0.1 with radius 1.1, touching the critical point z=1.
export function section(theta: number) {
  const x = 1.1 * Math.cos(theta) - 0.1;
  const y = 1.1 * Math.sin(theta);
  const inverse = 1 / (x * x + y * y);
  return { x: x * (1 + inverse), y: y * (1 - inverse) };
}
