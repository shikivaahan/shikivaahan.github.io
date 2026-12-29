// Solve 5λ = b + s, sλ = ε for ε > 0. Compute the larger root
// magnitude by addition and recover the other variable via the product.
export function equilibrium(b: number, epsilon: number) {
  const sum = (Math.sqrt(b * b + 20 * epsilon) + Math.abs(b)) / 2;
  if (b < 0) return { slack: sum, multiplier: epsilon / sum };
  const multiplier = sum / 5;
  return { slack: epsilon / multiplier, multiplier };
}
