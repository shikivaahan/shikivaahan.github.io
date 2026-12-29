// Each row holds May 1–31 in tenths of a degree (KNMI station 260, TN).
export function compare(years: number[][], start: number, width = 5) {
  const counts = [0, 0, 0];
  let temperature = 0;
  let squares = 0;
  for (const may of years) {
    let difference = 0;
    for (let block = 0; block < 3; block++) {
      const from = start - 1 + (block - 1) * width;
      const weight = block === 1 ? 1 : -0.5;
      let frost = false;
      for (let i = from; i < from + width; i++) {
        if (may[i] < 0) frost = true;
        temperature += weight * may[i];
      }
      if (frost) {
        counts[block]++;
        difference += weight;
      }
    }
    squares += difference ** 2;
  }
  const n = years.length;
  const excess = (counts[1] - (counts[0] + counts[2]) / 2) / n;
  return {
    start, counts, excess,
    standardError: Math.sqrt((squares - n * excess ** 2) / (n * (n - 1))),
    temperature: temperature / (10 * n * width),
  };
}

export function strongest(years: number[][]) {
  let best = compare(years, 6);
  for (let start = 7; start <= 22; start++) {
    const candidate = compare(years, start);
    if (candidate.excess > best.excess) best = candidate;
  }
  return best.start;
}
