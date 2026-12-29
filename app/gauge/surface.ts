type Layout = { x: number[]; y: number[]; hole: number[] };
export type Tap = { x: number; y: number; hole: number | null; cp: number };
export type Point = [number, number];

export function surface(layout: Layout, cp: number[], folded: boolean) {
  const taps: Tap[] = layout.x.map((x, i) => ({
    x, y: layout.y[i], hole: layout.hole[i], cp: cp[i],
  }));
  const edge: Tap = { x: 1, y: 0, hole: null, cp: cp[0] };
  if (folded) {
    const widest = taps.reduce((a, b) => Math.abs(a.y) > Math.abs(b.y) ? a : b);
    const height = (p: Tap) => Math.abs(p.y);
    const byHeight = (a: Tap, b: Tap) => height(a) - height(b);
    const front = taps.filter(p => p.x <= widest.x).sort(byHeight);
    const rear = [edge, ...taps.filter(p => p.x >= widest.x).sort(byHeight)];
    const point = (p: Tap): Point => [height(p), p.cp];
    // The two staggered rows give matching heights after reflection.
    const pieces = front.slice(1).map((b, i) => {
      const a = front[i], c = rear[i], d = rear[i + 1];
      const width = height(b) - height(a);
      const mean = ((a.cp - c.cp) + (b.cp - d.cp)) / 2;
      return {
        ends: [a, b, c, d], highlight: [point(a), point(b), point(d), point(c)],
        width, mean, force: 2 * width * mean,
      };
    });
    return {
      taps, pieces, lines: [front.map(point), rear.slice(1).map(point)],
      outline: [...front, ...rear.slice(0, -1).reverse()],
      force: pieces.reduce((total, p) => total + p.force, 0),
    };
  }

  const point = (p: Tap): Point => [p.x, p.cp];
  const outline = [edge, ...taps, edge];
  const pieces = outline.slice(1).map((b, i) => {
    const a = outline[i];
    const width = b.y - a.y;
    const mean = (a.cp + b.cp) / 2;
    return { ends: [a, b], highlight: [point(a), point(b)], width, mean, force: width * mean };
  });
  return {
    taps, pieces, outline,
    lines: [taps.filter(p => p.y <= 0).map(point), taps.filter(p => p.y >= 0).map(point)],
    force: pieces.reduce((total, p) => total + p.force, 0),
  };
}
