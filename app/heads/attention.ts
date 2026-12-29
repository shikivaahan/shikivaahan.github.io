// Keys and values are both (0, 1) across positions A and B.
// The softmax weight on B is therefore also the head output at B.
function head(query: number) {
  return { query, weightB: 1 / (1 + Math.exp(-query)) };
}

export function attention(t: number, dense: boolean) {
  const first = head(dense ? 1 + t : 1);
  const second = head(dense ? 1 - t : t);
  return {
    first, second,
    sum: first.weightB + second.weightB,
    difference: first.weightB - second.weightB,
  };
}
