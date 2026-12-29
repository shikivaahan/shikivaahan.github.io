// Counts refer to changes of score, not edits to the text.
export function stratum(size: number, neutral: number, challenge: number, initiallyRight: boolean) {
  const min = Math.max(0, neutral + challenge - size);
  const max = Math.min(neutral, challenge);
  function pair(overlap: number) {
    const rows = Array.from({ length: size }, (_, i) => {
      // Keep neutral changes on the left. Slide the other run across them.
      const start = neutral - overlap;
      const n = initiallyRight !== (i < neutral);
      const c = initiallyRight !== (i >= start && i < start + challenge);
      return { neutral: n, challenge: c, difference: Number(c) - Number(n) };
    });
    let wins = 0, losses = 0;
    for (const { difference } of rows) {
      if (difference > 0) wins++;
      if (difference < 0) losses++;
    }
    return { rows, wins, losses };
  }
  return { min, max, pair };
}
