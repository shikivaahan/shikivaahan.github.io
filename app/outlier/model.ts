export const history = [100, 110, 105];
export const arrivals = [11000, 1.15, 120, 130, 140, 135000];

// Positive quantities in one unit. Keep the raw archive independent of decisions.
export function screen(value: number, reference: readonly number[]) {
  if (reference.length < 3) return null;
  const sorted = [...reference].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  const median = sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
  const factor = Math.max(value, median) / Math.min(value, median);
  return { median, factor, flag: factor > 100 };
}

export function review(batch: readonly number[], retrospective = false) {
  return batch.map((value, index) => {
    const reference = history.concat(batch.slice(0, index));
    if (retrospective) reference.push(...batch.slice(index + 1));
    return screen(value, reference)!;
  });
}
