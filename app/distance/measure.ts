export type Rule = 1 | 2 | 4 | "octagon";

function squared(x: number, y: number, rule: Rule) {
  const sum = Math.abs(x) + Math.abs(y);
  switch (rule) {
    case 1: return sum ** 2;
    case 2: return x * x + y * y;
    case 4: return Math.sqrt(x ** 4 + y ** 4);
    case "octagon": return Math.max(x * x, y * y, sum ** 2 / 2);
  }
}

// Adjacent sides (1, 0) and (shift, 1). Each entry is one squared length.
export function measure(rule: Rule, shift: number) {
  const u = squared(1, 0, rule);
  const v = squared(shift, 1, rule);
  return {
    sides: [u, v, u, v],
    diagonals: [squared(1 + shift, 1, rule), squared(1 - shift, -1, rule)],
  };
}
