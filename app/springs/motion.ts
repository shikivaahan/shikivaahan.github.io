type Mass = { x: number; v: number };

function state(left: Mass, right: Mass) {
  const extension = right.x - left.x;
  const kinetic = (left.v ** 2 + right.v ** 2) / 2;
  const outer = (left.x ** 2 + right.x ** 2) / 2;
  const middle = extension ** 2 / 2;
  return { left, right, extension, kinetic, outer, middle, total: kinetic + outer + middle };
}

export type State = ReturnType<typeof state>;

// The two oscillators have identical coefficients, so we can advance them
// in visit order and put them back in spatial order only at readout.
export function compare(steps: number, h: number, rightFirst: boolean) {
  const c = Math.cos(Math.SQRT2 * h), s = Math.sin(Math.SQRT2 * h);
  function advance(mass: Mass, neighbour: Mass) {
    const centre = neighbour.x / 2;
    const offset = mass.x - centre;
    return {
      x: centre + c * offset + s * mass.v / Math.SQRT2,
      v: c * mass.v - Math.SQRT2 * s * offset,
    };
  }
  const spatial = (a: Mass, b: Mass) => rightFirst ? state(b, a) : state(a, b);
  let a = { x: 0, v: 1 }, b = a;
  let oldA = a, oldB = b;
  for (let i = 0; i < steps; i++) {
    oldA = a;
    oldB = b;
    a = advance(a, b);
    b = advance(b, a);
  }
  const t = steps * h;
  const exact = { x: Math.sin(t), v: Math.cos(t) };
  return {
    coupled: state(exact, exact),
    before: spatial(oldA, oldB),
    partial: spatial(a, oldB),
    split: spatial(a, b),
  };
}
