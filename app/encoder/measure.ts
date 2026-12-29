// At 40,000 RPM each revolution takes 1,500 microseconds.
export function measure(events: number, gateUs: number, periods: number, phase: number) {
  const spacing = 1500 / events;
  const width = gateUs * events / 1500;
  // Event coordinates are integers. Exclude the opening edge, include the closing edge.
  const count = Math.floor(phase + width) - Math.floor(phase);
  const step = 60_000_000 / (events * gateUs);
  const ticks = 15_000 * periods / events; // 10 MHz reference, 0.1 us per tick
  const short = Math.floor(ticks);
  const long = Math.ceil(ticks);
  const reciprocal = (n: number) => 600_000_000 * periods / (n * events);
  return {
    spacing, width, count, step, gated: count * step,
    span: spacing * periods, short, long, low: reciprocal(long), high: reciprocal(short),
  };
}
