// Metres above flat ground; only the receiver moves.
export const span = 40;
export const source = 0.2;
export const layer = 0.6;

export function beam(height: number, extinction: number) {
  const rise = height - source;
  const fraction = height <= layer ? 1 : (layer - source) / rise;
  const length = fraction * Math.hypot(span, rise);
  return { fraction, length, transmission: Math.exp(-extinction * length) };
}
