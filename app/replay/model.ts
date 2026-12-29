type Book = [number, number]; // quantities at 8 and 9 cents

type Delivery =
  | { seq: number; snapshot: Book; hash: string }
  | { seq: number; level: 0 | 1; size: number };

function apply(book: Book, row: Delivery): Book {
  if ("snapshot" in row) return [...row.snapshot];
  book[row.level] = row.size;
  return book;
}

// One publisher epoch and outcome. Compare the prototype's empty-hash
// snapshot key with a journal that retains each separate delivery.
export function replay(size: number, through: number, journal: boolean) {
  const stream: Delivery[] = [
    { seq: 41, snapshot: [30,20], hash: "" },
    { seq: 42, level: 0, size },
    { seq: 43, snapshot: [size,20], hash: "" },
    { seq: 44, level: 1, size: 25 },
  ];
  let actual: Book = [0,0];
  const stored: Delivery[] = [];
  const seen = new Set<string>();
  for (const row of stream) {
    if (row.seq > through) break;
    actual = apply(actual, row);
    if (row.seq === 42) continue; // disconnected
    if ("snapshot" in row && !journal) {
      if (seen.has(row.hash)) continue;
      seen.add(row.hash);
    }
    stored.push(row);
  }
  const rebuilt = stored.reduce<Book>(apply, [0,0]);
  return { stored, actual, rebuilt };
}
