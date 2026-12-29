// Warren & Brandt (2008), imaginary refractive index at two vacuum wavelengths.
function absorptionPerMm(nm: number, k: number) {
  return 4 * Math.PI * k * 1e6 / nm;
}

export const green = absorptionPerMm(560, 2.839e-9);
export const infrared = absorptionPerMm(1613, 2.659e-4);

export function survival(perMm: number, mm: number) {
  return Math.exp(-perMm * mm);
}

// Equal incident powers; vary the spread while holding the mean at 1 mm.
export function pair(perMm: number, spread: number) {
  const short = survival(perMm, 1 - spread);
  const long = survival(perMm, 1 + spread);
  return { short, long, mean: (short + long) / 2 };
}
