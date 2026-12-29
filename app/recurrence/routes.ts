// Single defect of magnitude one in P2, no later defects.
export function routes(x: number, h: number) {
  const via = (7 * x / 4) * (5 * x / 3) * h;
  const direct = -3 * h / 4;
  return { via, direct, net: via + direct, allowance: Math.abs(via) + Math.abs(direct) };
}
