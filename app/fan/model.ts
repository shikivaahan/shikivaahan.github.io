export const hub = 0.3; // metres; tip radius is 1 m

// Uniform axial inflow below the local speed of sound, without swirl.
export function inlet(rpm: number, axial: number, kelvin: number, radius: number) {
  const omega = rpm * Math.PI / 30;
  const sound = Math.sqrt(1.4 * 287 * kelvin);
  const blade = omega * radius;
  const relative = Math.hypot(blade, axial);
  const sonicRadius = Math.sqrt(sound ** 2 - axial ** 2) / omega;
  return { sound, blade, relative, sonicRadius, mach: relative / sound };
}
