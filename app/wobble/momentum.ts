// SI units. The thin disc has transverse inertia 1 and axial inertia 2.
const initialAxial = 2;
const magnitude = 4;
export const initialTransverse = Math.sqrt(magnitude ** 2 - initialAxial ** 2);

function reading(transverse: number, axial: number) {
  const spin = axial / 2;
  return {
    axial,
    spin,
    rate: Math.hypot(transverse, spin),
    energy: (transverse ** 2 + axial * spin) / 2,
    angle: Math.atan2(transverse, axial) * 180 / Math.PI,
  };
}

export function compare(removedPercent: number) {
  const transverse = initialTransverse * (1 - removedPercent / 100);
  return {
    transverse,
    internal: reading(transverse, Math.sqrt(magnitude ** 2 - transverse ** 2)),
    external: reading(transverse, initialAxial),
  };
}
