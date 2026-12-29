const density = 1.2;
const specificHeat = 1005;
export const referenceDrag = 0.005;

// The two steady balances coincide at referenceDrag. Depth sets the
// thermal mass only; the specified driving force is per ground area.
export function balance(speed: number, drag: number, depth: number, fixed: "speed" | "force") {
  const wind = fixed === "speed" ? speed : speed * Math.sqrt(referenceDrag / drag);
  const stress = density * drag * wind ** 2;
  const power = stress * wind;
  const hourly = 3600 * power / (density * specificHeat * depth);
  return { wind, stress, power, hourly };
}
