// For the two odd precisions, −1/3 lies between consecutive multiples of
// 1/q and rounds toward zero. Keep the product exact until after adding one.
export function thirds(bits: number) {
  const denominator = 1n << BigInt(bits + 1);
  const numerator = -denominator / 3n;
  const remainder = 3n * numerator + denominator;
  return {
    numerator, denominator,
    position: Number(3n - remainder) / 3,
    midpoint: Number(remainder) / 2,
    residual: Number(remainder) / Number(denominator),
  };
}

// In both precisions the exact product is the midpoint above −1. The
// residual itself is a power of two, so a fused sum and halving are exact.
export function evaluate(bits: 3 | 53, fused: boolean, targetStored: boolean) {
  const input = thirds(bits);
  const sum = fused ? input.residual : 0;
  const answer = sum / 2;
  const target = targetStored ? input.residual / 2 : 0;
  return { ...input, sum, answer, target, error: answer - target };
}
