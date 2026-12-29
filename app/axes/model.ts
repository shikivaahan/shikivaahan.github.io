const sample = [[1, 4, 1], [7, 2, 6], [9, 8, 7]];

export function compare(rows: number, columns: number, shift: number) {
  const input = sample.slice(0, rows).map((row, i) =>
    row.slice(0, columns).map(x => i === 1 ? x + shift : x)
  );
  const means = input.map(row => row.reduce((a, b) => a + b) / columns);

  function subtract(keep: boolean) {
    const width = keep ? 1 : rows;
    if (width !== columns && width !== 1 && columns !== 1) return null;
    return input.map((row, i) => {
      const cells = Array.from({ length: Math.max(width, columns) }, (_, j) => {
        const source = keep ? i : width === 1 ? 0 : j;
        const x = row[columns === 1 ? 0 : j];
        return { x, source, value: x - means[source] };
      });
      return { cells, sum: cells.reduce((total, cell) => total + cell.value, 0) };
    });
  }

  return { means, dropped: subtract(false), kept: subtract(true) };
}
