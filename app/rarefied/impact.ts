// Cold beam along +x. Velocities in units of beam speed; forces in q times full area.
export function impact(degrees: number, mirror: boolean) {
  const angle = degrees * Math.PI / 180;
  const c = degrees === 90 ? 0 : Math.cos(angle);
  const s = Math.sin(angle);
  // Specular reflection removes twice the incident normal velocity.
  const outX = mirror ? 1 - 2 * c * c : 0;
  const outY = mirror ? -2 * c * s : 0;
  return { c, s, outX, outY, drag: 2 * c * (1 - outX), transverse: -2 * c * outY };
}
