// Four quarter-metre intervals. Positive twist does work against rising s-slope.
export const profiles = {
  Uniform: [4, 4, 4, 4],
  Rising: [2, 3, 4, 5],
  Falling: [5, 4, 3, 2],
};

export function resolveEdge(twist: readonly number[], progress: number) {
  const resolved = Math.min(1, Math.max(0, (progress - .1) / .35));
  const cancelled = Math.min(1, Math.max(0, (progress - .55) / .35));
  const nodes = Array.from({ length: twist.length + 1 }, (_, i) => {
    const left = twist[i - 1] ?? 0;
    const right = twist[i] ?? 0;
    // Remove only equal and opposite forces acting at the same point.
    const common = Math.min(left, right) * cancelled;
    return {
      up: (right - common) * resolved,
      down: (left - common) * resolved,
      net: (right - left) * resolved,
    };
  });
  return { nodes, resolved, cancelled };
}
