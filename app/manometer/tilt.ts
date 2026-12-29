const degree = Math.PI / 180;
const pascalsPerMm = 9.81;
export const pressure = 245;
export const head = pressure / pascalsPerMm;
export const travel = 200;

// True angle in degrees. Only the reported angle is in error.
export function reading(angle: number, angleLimit: number) {
  const theta = angle * degree;
  const delta = angleLimit * degree;
  const distance = head / Math.sin(theta);
  if (distance > travel) return { distance, errors: null };

  const ruler = pascalsPerMm * Math.sin(theta) * Math.sqrt(2 / 3);
  const tilt = angle === 90 ? 0 : pressure * delta / (Math.sqrt(3) * Math.tan(theta));
  const lower = pascalsPerMm * (distance - 2) * Math.sin(theta - delta);
  const upper = pascalsPerMm * (distance + 2) * Math.sin(Math.min(Math.PI / 2, theta + delta));
  return { distance, errors: { ruler, tilt, standard: Math.hypot(ruler, tilt), lower, upper } };
}
