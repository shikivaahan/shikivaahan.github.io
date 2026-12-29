// A single exponential fitted to the two launch densities in /eclipse/.
// Height in km, density in pg/m³. Other coordinates and weather stay fixed.
const slope = Math.log(6.95 / 23.6) / 100;
export function density(height: number) {
  return 23.6 * Math.exp((height - 700) * slope);
}

export function lookups(width: number, highFirst: boolean) {
  const cells = new Map<number, number>();
  const visits = highFirst ? [707.6, 702.3, 705] : [702.3, 707.6, 705];
  return visits.map(height => {
    const left = 700 + width * Math.floor((height - 700) / width);
    const stored = cells.get(left);
    if (stored === undefined) cells.set(left, height);
    const source = stored ?? height;
    const answer = density(source);
    const direct = density(height);
    return { height, left, hit: stored !== undefined, source, answer, direct, error: answer / direct - 1 };
  });
}
