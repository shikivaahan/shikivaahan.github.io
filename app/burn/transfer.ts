// Radii in km, speeds in km/s, public angles in degrees.
const mu = 398600;
const low = 7000;
const high = 42164;
const axis = (low + high) / 2;
export const degree = Math.PI / 180;
export const inclination = 30;
export const initial = Math.sqrt(mu / low);
export const perigee = Math.sqrt(mu * (2 / low - 1 / axis));
export const apogee = Math.sqrt(mu * (2 / high - 1 / axis));
export const final = Math.sqrt(mu / high);

function impulse(u: number, v: number, angle: number) {
  return Math.sqrt((v - u) ** 2 + 4 * u * v * Math.sin(angle * degree / 2) ** 2);
}

export function split(angle: number) {
  const first = impulse(initial, perigee, angle);
  const second = impulse(apogee, final, inclination - angle);
  return { first, second, total: first + second };
}

// For these speed ratios both marginal costs increase with their own turn.
function balance() {
  let left = 0;
  let right = inclination;
  while (right - left > 1e-10) {
    const angle = (left + right) / 2;
    const { first, second } = split(angle);
    const cost = initial * perigee * Math.sin(angle * degree) / first;
    const saving = apogee * final * Math.sin((inclination - angle) * degree) / second;
    if (cost < saving) left = angle;
    else right = angle;
  }
  return (left + right) / 2;
}

export const optimum = balance();
