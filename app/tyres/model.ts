// Times in hundredths of a second. A positive gap puts Soft ahead.
export function stint(start: number) {
  let gap = start;
  const laps = Array.from({ length: 28 }, (_, index) => {
    const lap = index + 1;
    const change = 40 + 6 * index - 10 * index;
    const before = gap;
    gap += change;
    return { lap, before, change, gap };
  });
  return { laps, catchLap: laps.find(row => row.gap <= 0)?.lap };
}
