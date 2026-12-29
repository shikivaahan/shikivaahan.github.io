// Clockwise round the square. Horizontal moves flip B, vertical moves flip A.
export const states = [[1, -1], [1, 1], [-1, 1], [-1, -1]] as const;
export type Site = 'A' | 'B';
export type Rule = 'Energy' | 'Incoming';

export function energy(index: number, bias: number) {
  const [a, b] = states[index];
  return -((1 + bias) * a * b + (1 - bias) * b * a) / 2;
}

export function update(index: number, site: Site, rule: Rule, bias: number) {
  const flipped = index ^ (site === 'B' ? 1 : 3);
  if (rule === 'Energy') {
    return energy(flipped, bias) < energy(index, bias) ? flipped : index;
  }
  const [a, b] = states[index];
  const incoming = site === 'B' ? 1 + bias : 1 - bias;
  return incoming * a * b < 0 ? flipped : index;
}

export const order = ['B', 'A', 'B', 'A', 'B'] as const;

export function trajectory(rule: Rule, bias: number) {
  const path = [0];
  for (const site of order) path.push(update(path[path.length - 1], site, rule, bias));
  return path;
}
