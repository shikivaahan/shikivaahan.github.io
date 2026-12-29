export const operations = [
  'Before any edit',
  'row["n"] = 2',
  'row["xs"].append(9)',
  'row["xs"] = [9]',
  'row = {"n": 2, "xs": [9]}',
] as const;

export type Operation = typeof operations[number];

export function experiment(operation: Operation) {
  let row = { n: 1, xs: [4] };
  const original = row;
  const firstList = row.xs;
  const shallow = { ...row };
  const deep = { ...row, xs: [...row.xs] };

  switch (operation) {
    case 'row["n"] = 2': row.n = 2; break;
    case 'row["xs"].append(9)': row.xs.push(9); break;
    case 'row["xs"] = [9]': row.xs = [9]; break;
    case 'row = {"n": 2, "xs": [9]}': row = { n: 2, xs: [9] }; break;
  }

  return Object.entries({ row, original, shallow, deep }).map(([name, value]) => ({
    name,
    dict: value === original ? 'A' : value === shallow ? 'B' : value === deep ? 'C' : 'D',
    list: value.xs === firstList ? 'X' : value.xs === deep.xs ? 'Y' : 'Z',
    ...value,
  }));
}
