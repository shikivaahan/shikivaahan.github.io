// SI units. Motion is prescribed only for 0 <= t <= 6, emission before Mach one.
export const sound = 340;
export const sonic = 2;
export const end = 6;
export const initialBraking = 85;
const atSonic = sound * sonic + initialBraking * sonic ** 2 / 2;

export function speed(t: number, braking: number) {
  return sound - (t < sonic ? initialBraking : braking) * (t - sonic);
}

function position(t: number, braking: number) {
  return atSonic + (t - sonic) * (sound + speed(t, braking)) / 2;
}

export function encounter(emission: number, braking: number) {
  const t = sonic + (sonic - emission) * Math.sqrt(initialBraking / braking);
  return t <= end ? t : null;
}

export function snapshot(t: number, emission: number, braking: number) {
  const origin = position(emission, braking);
  const radius = sound * Math.max(0, t - emission);
  const source = position(t, braking);
  const until = Math.max(emission, Math.min(t, sonic));
  const earned = (until - emission) * (speed(emission, braking) + speed(until, braking) - 2 * sound) / 2;
  const lost = braking * Math.max(0, t - sonic) ** 2 / 2;
  return { source, origin, radius, earned, lost };
}
