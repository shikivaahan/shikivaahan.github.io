// Two fundamental cycles in experiments/thermometer/count.py. Both walks
// start at 24, take their outside path to 40, then use the same return edge.
export const edges = [
  [24, 40], [24, 14], [14, 26], [26, 40],
  [24, 39], [39, 50], [50, 51], [51, 40],
] as const;

export function walk(mask: number) {
  const signs: Record<number, number> = { 24: 1 };
  const loops = [mask & 1, mask & 1];
  edges.forEach(([from, to], i) => {
    const flip = (mask >> i) & 1;
    if (i) loops[i < 4 ? 0 : 1] += flip;
    // At 40 display the sign demanded by the shared edge, not the last walk.
    if (i === 0 || to !== 40) signs[to] = signs[from] * (flip ? -1 : 1);
  });
  return { signs, loops };
}

// cycle_masks in count.py, excluding the self-edge. Order doesn't affect
// the final tally. The 38 bridges all have mask zero.
const masks = [
  33, 33, 5, 56, 30, 2, 32, 1, 4, 1, 56, 76, 66, 16, 2, 4, 56, 8, 64, 64, 16, 32, 64,
  ...Array<number>(38).fill(0),
];

function multiplicities() {
  const ways = Array.from({ length: masks.length + 1 }, () => new Float64Array(128));
  ways[0][0] = 1;
  masks.forEach((mask, i) => {
    // Descending order keeps this edge from entering the same set twice.
    for (let d = i; d >= 0; d--) {
      for (let p = 0; p < 128; p++) ways[d + 1][p ^ mask] += ways[d][p];
    }
  });
  return ways.map(row => 8 * row[0]);
}

export const counts = multiplicities();

export function equilibrium(temperature: number) {
  const probabilities = counts.map((a, d) => a * Math.exp(-2 * d / temperature));
  const total = probabilities.reduce((sum, w) => sum + w, 0);
  let mean = 0, tail = 0;
  for (let d = 0; d < probabilities.length; d++) {
    const p = probabilities[d] /= total;
    mean += d * p;
    if (d <= 3) tail += p;
  }
  return { mean, tail, probabilities };
}
