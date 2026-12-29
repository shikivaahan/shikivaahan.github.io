// Signed contributions of the three Simpson nodes, in x order.
const samples = [
  { name: 'Line', values: [-1, 0, 1], target: 0 },
  { name: 'Parabola', values: [1, -0.5, 1], target: 0 },
  { name: 'Flat roof', values: [1, 1, 1], target: 2 },
];

export function moments(scale: number) {
  return samples.map(({ name, values, target }) => {
    const thirds = values.map((v, i) => v * scale * (i === 1 ? 4 : 1));
    return {
      name, values, target, parts: thirds.map(v => v / 3),
      sum: (thirds[0] + thirds[1] + thirds[2]) / 3,
    };
  });
}
