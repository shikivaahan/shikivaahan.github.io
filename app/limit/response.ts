export type Drive = "Step" | "Sine" | "One cycle";

const period = 2 * Math.PI;
const atCutoff = Math.expm1(-period) / 2;

export function input(drive: Drive, t: number) {
  if (drive === "Step") return 1;
  if (drive === "One cycle" && t >= period) return 0;
  return Math.sin(t);
}

// y' + y = input, starting at zero. After cutoff only free decay remains.
export function response(drive: Drive, t: number) {
  if (drive === "Step") return -Math.expm1(-t);
  if (drive === "One cycle" && t >= period) return atCutoff * Math.exp(period - t);
  return (Math.sin(t) - Math.cos(t) + Math.exp(-t)) / 2;
}
