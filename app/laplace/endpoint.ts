export function transform(sigma: number, omega: number) {
  const a = sigma - 1;
  const norm2 = a * a + omega * omega;
  const inverse = norm2 === 0 ? null : { x: a / norm2, y: -omega / norm2 };

  function integral(t: number) {
    if (!inverse) return { x: t, y: 0 };
    const phase = omega * t;
    const growth = Math.exp(-a * t);
    // 1 − exp(−at) cos(ωt), without subtracting nearly equal numbers.
    const real = -Math.expm1(-a * t) + 2 * growth * Math.sin(phase / 2) ** 2;
    const imag = growth * Math.sin(phase);
    return { x: real * inverse.x - imag * inverse.y, y: real * inverse.y + imag * inverse.x };
  }

  // The speed along the curve is the modulus of the integrand.
  function arcFraction(t: number, end: number) {
    return a === 0 ? t / end : Math.expm1(-a * t) / Math.expm1(-a * end);
  }

  return { inverse, integral, arcFraction };
}
