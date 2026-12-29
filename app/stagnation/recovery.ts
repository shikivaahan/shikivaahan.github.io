// Air density 1.2 kg/m³; speeds in m/s, pressures in Pa.
export function recovery(upstream: number, local: number) {
  const reference = 0.6 * upstream ** 2;
  const rise = reference - 0.6 * local ** 2;
  return { reference, rise, cp: reference === 0 ? null : rise / reference };
}
