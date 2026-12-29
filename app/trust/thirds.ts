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
