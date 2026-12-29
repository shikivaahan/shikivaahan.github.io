// Fixed space axes: +z is the front normal. At zero spin angle the body
// offset points along +x. Ideal 100 m² mirror at sin(tilt) = 1/√3.
const push = 2 * (1361 / 299792458) * 100 * (2 / 3) * 1e6; // µN
const rate = 2 * Math.PI / 60; // rad/s at one rpm

export function spin(degrees: number, offsetCm: number, cut: boolean) {
  const theta = degrees * Math.PI / 180;
  const x = offsetCm * Math.cos(theta), y = offsetCm * Math.sin(theta);
  const force = cut && degrees >= 180 ? 0 : push;
  // r × (0, 0, −F), converted from centimetres to metres.
  const tx = -y * force / 100, ty = x * force / 100;
  // Integrate each space component in time; the integral stops growing
  // when the light goes out, although the application point keeps moving.
  const lit = cut ? Math.min(theta, Math.PI) : theta;
  const scale = offsetCm / 100 * push / rate;
  return {
    x, y, force, tx, ty,
    hx: scale * (Math.cos(lit) - 1), hy: scale * Math.sin(lit),
  };
}
