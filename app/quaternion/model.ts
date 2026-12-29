// Active rotation about +z; the i and j components stay zero.
export function spin(degrees: number) {
  const half = degrees * Math.PI / 360;
  const w = Math.cos(half), z = Math.sin(half);
  // Image of the marked corner's unit vector under q i q*.
  const x = w * w - z * z, y = 2 * w * z;
  return {
    w, z, x, y,
    chord: Math.hypot(w - 1, z),
    separation: Math.atan2(Math.abs(y), x) * 180 / Math.PI,
    // Keep the continuous representative at the two exact ties.
    pinnedZ: degrees > 180 && degrees < 540 ? -z : z,
  };
}
