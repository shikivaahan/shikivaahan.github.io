// One exposed face, Orekit 12.0 BoxAndSolarArraySpacecraft, lines 176–205.
// Inertial axes: craft (7500, air), atmosphere (0, air), in m/s.
export type Cut = 'none' | 'parallel' | 'factor';

export function panel(degrees: number, air: number, arm: number, cut: Cut) {
  const angle = degrees * Math.PI / 180;
  const c = Math.cos(angle), s = Math.sin(angle);
  const speed = 7500;
  const q = 0.5 * 1e-12 * speed ** 2;
  const ratio = 0.5;
  const factor = cut === 'factor' ? 0 : 1;
  // Area 1 m², panel coefficient 1. Convert to micronewtons.
  const intercepted = 1e6 * q * c * factor;
  const fx = cut === 'parallel' ? 0 : -intercepted * (1 - ratio + 2 * ratio * c);
  const fy = -intercepted * 2 * ratio * s;
  const moment = -arm * (s * fy + c * fx); // arm along (-s, c)
  const power = (speed * fx + air * fy) / 1000; // milliwatts
  return { fx, fy, moment, power };
}
