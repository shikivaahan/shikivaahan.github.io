// Follow the 150 KCAS column. Times are seconds; energy height is in feet.
type Section = { lines: number[][]; partial: number[] };

export function climbClock(rows: Section[], reduced: boolean) {
  let time = 0, previousEnergy = 0, previousPower = 0;
  return rows.map(({ lines, partial }, i) => {
    const altitude = i * 1000;
    const tas = lines[0][0];
    const power = reduced ? partial[0] : lines[1][0];
    const energy = altitude + (tas * 1852 / 3600) ** 2 / (2 * 9.80665 * 0.3048);
    // Trapezoidal integral of dt = dE_s / P_s along this climb alone.
    if (i) time += (energy - previousEnergy) * (1 / previousPower + 1 / power) / 2;
    previousEnergy = energy;
    previousPower = power;
    return { altitude, tas, power, time };
  });
}

export function sampleClimb(track: ReturnType<typeof climbClock>, axis: 'time' | 'altitude', value: number) {
  const index = track.findIndex(row => row[axis] >= value);
  if (index <= 0) return index === 0 ? track[0] : track[track.length - 1];
  const a = track[index - 1], b = track[index];
  const fraction = (value - a[axis]) / (b[axis] - a[axis]);
  const lerp = (key: keyof typeof a) => a[key] + (b[key] - a[key]) * fraction;
  return { altitude: lerp('altitude'), tas: lerp('tas'), power: lerp('power'), time: lerp('time') };
}
