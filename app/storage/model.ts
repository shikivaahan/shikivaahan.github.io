// Each entry is useful demand in W for a quarter of the night.
export const profiles = {
  Steady: [150, 150, 150, 150],
  Short: [90, 330, 90, 90],
  Long: [90, 330, 330, 90],
};
export const hours = 336;
const efficiency = 0.9;
const auxiliaries = 10 + 20; // pump and heater, W on the regulated bus

export function discharge(profile: keyof typeof profiles, stackW: number, capacityKWh: number) {
  const loads = profiles[profile];
  const duration = hours / loads.length;
  const availableW = stackW * efficiency - auxiliaries;
  let remainingWh = capacityKWh * 1000;
  let demandWh = 0;
  let missedWh = 0;
  const spans = loads.map((load, index) => {
    const output = Math.min(load, availableW);
    const draw = (output + auxiliaries) / efficiency;
    const start = index * duration;
    const end = start + duration;
    const running = Math.min(duration, remainingWh / draw);
    const before = remainingWh / 1000;
    remainingWh = Math.max(0, remainingWh - draw * duration);
    demandWh += load * duration;
    missedWh += load * duration - output * running;
    return { start, end, stop: start + running, load, output, before, after: remainingWh / 1000 };
  });
  return {
    spans,
    requiredW: (Math.max(...loads) + auxiliaries) / efficiency,
    requiredKWh: (demandWh + auxiliaries * hours) / (1000 * efficiency),
    demandKWh: demandWh / 1000,
    missedKWh: missedWh / 1000,
    remainingKWh: remainingWh / 1000,
  };
}
