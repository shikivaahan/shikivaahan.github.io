// V P_s is a quadratic in V². Interpolate that product, then divide by
// the target speed. Units cancel, provided all four speeds use the same unit.
export function weights(speeds: number[], target: number) {
  return speeds.map((v, i) => speeds.reduce((w, u, j) =>
    i === j ? w : w * (target ** 2 - u ** 2) / (v ** 2 - u ** 2), v / target));
}
