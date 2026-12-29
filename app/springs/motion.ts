type Mass = { x: number; v: number };

function state(left: Mass, right: Mass) {
  const extension = right.x - left.x;
  const kinetic = (left.v ** 2 + right.v ** 2) / 2;
  const outer = (left.x ** 2 + right.x ** 2) / 2;
  const middle = extension ** 2 / 2;
  return { left, right, extension, kinetic, outer, middle, total: kinetic + outer + middle };
}

export type State = ReturnType<typeof state>;

// Besides the equal shove, the opening experiment allows the right mass
// to start at rest. The common and relative modes have frequencies 1 and √3.
export function physical(t: number, both = true) {
  const x = Math.sin(t), v = Math.cos(t);
  if (both) {
    const mass = { x, v };
    return state(mass, mass);
  }
  const d = Math.sin(Math.sqrt(3) * t) / Math.sqrt(3);
  const w = Math.cos(Math.sqrt(3) * t);
  return state({ x: (x + d) / 2, v: (v + w) / 2 }, { x: (x - d) / 2, v: (v - w) / 2 });
}

export type Side = "left" | "right";

// Only the visited oscillator runs. In particular, the other mass retains
// its stored velocity even though its position is held fixed for this solve.
export function visit(before: State, side: Side, duration: number) {
  if (!duration) return before;
  const { x, v } = before[side];
  const centre = before[side === "left" ? "right" : "left"].x / 2;
  const c = Math.cos(Math.SQRT2 * duration), s = Math.sin(Math.SQRT2 * duration);
  const after = {
    x: centre + c * (x - centre) + s * v / Math.SQRT2,
    v: c * v - Math.SQRT2 * s * (x - centre),
  };
  return side === "left" ? state(after, before.right) : state(before.left, after);
}

export function sweep(before: State, h: number, rightFirst: boolean) {
  const partial = visit(before, rightFirst ? "right" : "left", h);
  const split = visit(partial, rightFirst ? "left" : "right", h);
  return { before, partial, split };
}

// Cache the grid once per choice of h and order. Between grid points the
// comparison performs one *shorter pair* of solves to reach the cursor.
export function history(steps: number, h: number, rightFirst: boolean) {
  const states = [physical(0)];
  for (let k = 0; k < steps; k++) {
    states.push(sweep(states[k], h, rightFirst).split);
  }
  return states;
}

export function compare(steps: number, h: number, rightFirst: boolean, grid?: State[]) {
  const t = steps * h;
  const k = Math.max(0, Math.ceil(steps) - 1);
  const before = grid ? grid[k] : history(k, h, rightFirst)[k];
  return { coupled: physical(t), ...sweep(before, t - k * h, rightFirst) };
}
