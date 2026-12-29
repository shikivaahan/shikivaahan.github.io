export const routes = { near: "Near outlet", far: "Far outlet", spring: "Replacement spring" };
export type Route = keyof typeof routes;
export type Station = "middle" | "lower";

// Discharge in m³/s, elapsed times in minutes, tracer mass in g.
export function sample(route: Route, station: Station, farPeak: number) {
  const upper = 10;
  const hidden = 4;
  const visible = upper - hidden;
  const returned = route === "spring" ? 0 : hidden;
  const spring = route === "spring" ? hidden : 0;
  const middle = visible + (route === "near" ? returned : 0);
  const lower = visible + returned + spring;
  const flow = station === "middle" ? middle : lower;
  const peak = route === "near" ? (station === "middle" ? 3 : 6)
    : route === "far" && station === "lower" ? farPeak : null;
  const halfWidth = 2;
  const mass = 120;
  // Area of a triangle = halfWidth × height. Convert g/m³ to µg/L.
  const height = peak === null ? 0 : mass * 1000 / (flow * 60 * halfWidth);
  return { upper, hidden, visible, middle, lower, flow, peak, height, halfWidth };
}
