export const duration = 80;
export const omega = Math.PI / 5;
export const darkness = 5;

// Seconds, millimetres. The transverse acceleration has unit amplitude.
export function experiment(step: number, fraction: number, entry: number | null) {
  const bins = [];
  let estimate = 0;
  for (let start = 0; start < duration; start += step) {
    const end = Math.min(duration, start + step);
    const time = start + fraction * (end - start);
    const dark = entry !== null && time >= entry && time < entry + darkness;
    const acceleration = dark ? 0 : Math.cos(omega * time);
    estimate += acceleration * (end - start);
    bins.push({ start, end, time, acceleration, dark });
  }
  // Eight whole turns cancel. Subtract only the missing arc.
  const exact = entry === null ? 0 :
    (Math.sin(omega * entry) - Math.sin(omega * (entry + darkness))) / omega;
  return { bins, estimate, exact };
}

// Prescribed excursion in degrees, not a stability model.
export function tilt(time: number) {
  if (time <= 40 || time >= 50) return 30;
  return 30 + 12 * Math.sin(Math.PI * (time - 40) / 10) ** 2;
}

export function firstAlarm(interval: number) {
  for (let time = 0; time <= duration; time += interval) {
    if (tilt(time) > 36) return time;
  }
  return null;
}
