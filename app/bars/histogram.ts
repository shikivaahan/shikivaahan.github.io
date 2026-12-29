export const heights = [2, 1, 5, 6, 5, 5, 2, 3] as const;

type Entry = { height: number; start: number };
export type Span = Entry & { end: number };
export const area = ({ height, start, end }: Span) => height * (end - start);

export function runs(bars: readonly number[], height: number) {
  const spans: Span[] = [];
  let start = 0;
  for (let i = 0; i <= bars.length; i++) {
    if (i < bars.length && bars[i] >= height) continue;
    if (start < i) spans.push({ height, start, end: i });
    start = i + 1;
  }
  return spans;
}

// Each frame shares the unchanged tail of the stack with its predecessor.
export type Stack = Entry & { below: Stack | null };
type Frame = {
  action: 'push' | 'keep' | 'pop' | 'done';
  index: number;
  top: Stack | null;
  span: Span | null;
  best: Span | null;
};

function extend(top: Stack | null, height: number, start: number): Stack {
  return top?.height === height ? top : { height, start, below: top };
}

export function trace(bars: readonly number[]) {
  const frames: Frame[] = [];
  let top: Stack | null = null;
  let best: Span | null = null;
  for (let index = 0; index <= bars.length; index++) {
    const height = bars[index];
    let start = index;
    while (top && (index === bars.length || top.height > height)) {
      start = top.start;
      const span = { start, end: index, height: top.height };
      if (!best || area(span) > area(best)) best = span;
      top = top.below;
      frames.push({ action: 'pop', index, top, span, best });
    }
    if (index === bars.length) break;
    const previous: Stack | null = top;
    top = extend(previous, height, start);
    const span = { start: top.start, end: index + 1, height };
    frames.push({ action: top === previous ? 'keep' : 'push', index, top, span, best });
  }
  frames.push({ action: 'done', index: bars.length, top, span: best, best });
  return frames;
}
