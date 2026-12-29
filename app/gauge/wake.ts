type Rake = { head: number[]; z: number[]; chord: number };

export function outerTube(index: number, count: number) {
  return index < 3 || index >= count - 3;
}

export function wake({ head, z, chord }: Rake, reference: number | null, outerShift = 0, innerShift = 0) {
  const shifted = head.map((h, i) => h + (outerTube(i, head.length) ? outerShift : innerShift));
  const datum = reference ?? shifted.reduce((sum, h, i) =>
    outerTube(i, shifted.length) ? sum + h : sum, 0) / 6;
  const ratio = shifted.map(h => Math.sqrt(h / datum));
  // Split each trapezoid between its endpoints. Its half-width cancels
  // the factor of two in the wake momentum integral.
  const contributions = ratio.map((u, i) =>
    ((z[i + 1] ?? z[i]) - (z[i - 1] ?? z[i])) * u * (1 - u) / chord);
  return { datum, ratio, contributions, drag: contributions.reduce((a, b) => a + b, 0) };
}
