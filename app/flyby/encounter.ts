// Illustrative planar encounter. Kilometres, seconds, fixed axes.
export const mu = 640000;
export const planetRadius = 6000;
export const planetSpeed = 12;
export const excess = 8;
const a = mu / excess ** 2; // positive magnitude of the semimajor axis

export function encounter(periapsis: number, side: 1 | -1) {
  const e = 1 + periapsis / a;
  const b = Math.sqrt(e * e - 1);
  const turn = 2 * Math.asin(1 / e);
  const outX = side * excess * Math.sin(turn);
  const outY = excess * Math.cos(turn);

  function state(seconds: number) {
    const m = seconds * excess / a;
    let h = Math.asinh(m / e);
    for (let i = 0; i < 10; i++) {
      const correction = (e * Math.sinh(h) - h - m) / (e * Math.cosh(h) - 1);
      h -= correction;
      if (Math.abs(correction) < 1e-13) break;
    }
    const c = Math.cosh(h), s = Math.sinh(h);
    const r = a * (e * c - 1);
    // Rotate the periapsis axes until the inbound asymptote points up,
    // then reflect horizontally to put periapsis on the chosen side.
    const x = side * a * b * (c - e + s) / e;
    const y = a * (b * b * s - c + e) / e;
    const scale = excess * a / (r * e);
    const ux = side * scale * b * (s + c);
    const uy = scale * (b * b * c - s);
    return { x, y, r, ux, uy, radial: (x * ux + y * uy) / r,
      relative: Math.hypot(ux, uy), solar: Math.hypot(planetSpeed + ux, uy) };
  }

  return { state, turn, outX, outY, arrival: Math.hypot(planetSpeed, excess),
    departure: Math.hypot(planetSpeed + outX, outY) };
}
