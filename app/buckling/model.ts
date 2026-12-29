// Upright rigid links. Positive force is upward; lengths in m, forces in kN.
export const links = [
  { name: "A", stiffness: 8, reference: 1 },
  { name: "B", stiffness: 12, reference: -1 },
] as const;

type Link = typeof links[number];
const length = 1;

export function critical(link: Link) {
  return -link.stiffness / (link.reference * length);
}

export function tangent(link: Link, multiplier: number) {
  const force = multiplier * link.reference;
  return { force, stiffness: link.stiffness + force * length };
}

// First cantilever mode: x is distance from clamp as a fraction of length.
export function section(x: number) {
  const curvature = Math.cos(Math.PI * x / 2);
  return { displacement: 1 - curvature, energyDensity: 2 * curvature ** 2 };
}

export const patchWidth = 0.2;
export function energyShare(start: number) {
  const end = start + patchWidth;
  return patchWidth + (Math.sin(Math.PI * end) - Math.sin(Math.PI * start)) / Math.PI;
}
