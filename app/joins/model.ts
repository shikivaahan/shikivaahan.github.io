export const strategies = {
  fold: "Fold both files",
  all: "Compare every pair of chunks",
  whole: "Reuse the whole directory",
  sweep: "Wait to print unused addresses",
  shop: "Split both files by shop",
};

export const directory = ["A", "B"];

// Zero-based source positions are stable even when partitioning. Compare
// against the full join as a bag: a correct output consumes exactly one copy.
export function join(input: string, rule: keyof typeof strategies) {
  const receipts = Array.from(input);
  const left = receipts.map((_, i) => i);
  const right = directory.map((_, i) => i);
  const reference = new Set<string>();
  const rows: { pair: string; extra: boolean }[] = [];
  const pair = (r: number | null, d: number | null) =>
    `${r === null ? "–" : `r${r+1}`} ${d === null ? "–" : `d${d+1}`}`;

  function outer(rs: number[], ds: number[], emit: (row: string) => void, used = new Set<number>()) {
    for (const r of rs) {
      let matched = false;
      for (const d of ds) {
        if (receipts[r] === directory[d]) {
          matched = true;
          used.add(d);
          emit(pair(r, d));
        }
      }
      if (!matched) emit(pair(r, null));
    }
    return used;
  }
  function blanks(ds: number[], used: Set<number>, emit: (row: string) => void) {
    for (const d of ds) if (!used.has(d)) emit(pair(null, d));
  }
  const save = (row: string) => reference.add(row);
  blanks(right, outer(left, right, save), save);
  const print = (pair: string) => rows.push({ pair, extra: !reference.delete(pair) });
  const batch = (rs: number[], ds: number[]) => blanks(ds, outer(rs, ds, print), print);
  switch (rule) {
    case "fold":
      for (const i of left) batch([i], [i]);
      break;
    case "all":
      for (const r of left) for (const d of right) batch([r], [d]);
      break;
    case "whole":
      for (const r of left) batch([r], right);
      break;
    case "sweep": {
      const used = new Set<number>();
      for (const r of left) outer([r], right, print, used);
      blanks(right, used, print);
      break;
    }
    case "shop":
      for (const key of new Set([...receipts, ...directory])) {
        batch(left.filter(r => receipts[r] === key), right.filter(d => directory[d] === key));
      }
  }
  return { rows, missing: [...reference], receipts };
}
