// Orthographic side elevation with a small depth shear. The helix starts
// at the top of a turn. Split at the silhouettes so the near half of the
// wire occludes the far half, even when neighbouring turns overlap.
// Seven turns leave clearance for the 6.4-unit wire even during the
// shortest compressed, partial final step, not just at grid points.
const turns = 7;
const radius = 24;
const depth = 10;
const tangent = 4 * (Math.SQRT2 - 1) / 3;

export function helix(start: number, end: number) {
  const first = start + 20, last = end - 20;
  const pitch = (last - first) / turns;
  const q = pitch / 4, a = q / 3;
  const dx = depth * tangent, dy = radius * tangent;
  function half(sign: number) {
    const r = radius * sign;
    const controls = [a + sign*dx, 0, 2*a + sign*depth, r - sign*dy, q + sign*depth, r,
      a, sign*dy, 2*a + sign*(dx - depth), r, q - sign*depth, r];
    return `c${controls.map(n => Math.round(n*1000)/1000).join(" ")}`;
  }
  const near = half(1), far = half(-1);
  let front = '', back = '';
  for (let i = 0; i < turns; i++) {
    front += `M${first + pitch*i} ${-radius}${near}`;
    back += `M${first + pitch*(i + .5)} ${radius}${far}`;
  }
  // Bent end wires terminate inside the mounting collars, on the axle.
  back += `M${start} 0h8C${first} 0 ${first-13} -24 ${first} -24`;
  front += `M${last} -24C${last+13} -24 ${last} 0 ${end-8} 0H${end}`;
  return { front, back, pitch };
}

export const wall = 24;
export const halfWidth = 35;
export const rest = 204;
export const scale = 101;
export const origin = wall + rest + halfWidth;
export const width = 2 * origin + rest + 2 * halfWidth;

export function centres(left: number, right: number) {
  return [origin + scale * left, width - origin + scale * right];
}
