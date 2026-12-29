function students(group: string, count: number) {
  return Array.from({ length: count }, (_, i) => group + (i + 1));
}

function example(a: number, b: number, c: number) {
  const A = students("A", a);
  const B = students("B", b);
  const C = students("C", c);
  const markings: string[][] = [];
  for (const x of A) {
    for (const y of B) {
      for (const z of C) markings.push([x, y, z]);
    }
  }
  return { groups: [A, B, C], markings };
}

// One fixed roster per feasible split, using the first students in each class.
export const examples: ReturnType<typeof example>[] = [];
for (let a = 1; a <= 3; a++) {
  for (let b = 1; b <= 4; b++) {
    const c = 8 - a - b;
    if (c >= 1 && c <= 5) examples.push(example(a, b, c));
  }
}
