export type Profile = "Ramp" | "Bump";

// Horizontal position in mm. Linear interpolation of angle makes the
// optical path quadratic and the shadowgraph uniform between knots.
export function trace(profile: Profile, strength: number, vertical: boolean) {
  const knots = profile === "Ramp" ? [-6, -4, -3, 3, 4, 6] : [-6, -4, -2, 2, 4, 6];
  const peak = profile === "Ramp" ? 3 : 2;
  function ray(x: number) {
    const shoulder = Math.max(0, (4 - Math.abs(x)) / (4 - peak));
    const angle = strength * (Math.abs(x) > peak ? -Math.sign(x) * shoulder : -x / peak);
    const tilt = profile === "Ramp" ? strength * Math.min(1, shoulder) : angle;
    // mrad over one metre gives mm; the source spans one mrad.
    return { x, tilt, screen: x + tilt, transmission: 0.5 + (vertical ? tilt : 0) };
  }
  const rays = Array.from({ length: 49 }, (_, i) => ray(i / 4 - 6));
  let path = 0;
  const heights = rays.map(({ x, tilt }, i) => {
    if (i) path += (tilt + rays[i - 1].tilt) * (x - rays[i - 1].x) / 2;
    return path; // micrometres, measured relative to the left boundary
  });
  const boundaries = knots.map(ray);
  const bands = boundaries.slice(1).map((right, i) => {
    const left = boundaries[i];
    const intensity = (right.x - left.x) / (right.screen - left.screen);
    return { left: left.screen, right: right.screen, intensity };
  });
  return { rays, heights, boundaries, bands, centre: ray(0) };
}
