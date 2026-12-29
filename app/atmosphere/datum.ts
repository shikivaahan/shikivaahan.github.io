// leo-dynamics e070382, docs/atmosphere/evidence/validation-amendment-v1/
// altitude-datum.json, headline_in_domain_ratios: longitude means of JB2008
// candidate/reference density for the two spherical subtractions below.
const ratios = {
  200: { 0: [0.526386, 1], 45: [0.719696, 1.412953], 89.9: [1.000423, 2.030957] },
  400: { 0: [0.683098, 1], 45: [0.826195, 1.212086], 89.9: [1.000239, 1.463092] },
  600: { 0: [0.735084, 1], 45: [0.855853, 1.170242], 89.9: [1.000196, 1.365583] },
};

export function readings(h: keyof typeof ratios, latitude: keyof typeof ratios[400]) {
  const phi = latitude * Math.PI / 180;
  const a = 6378.137, b = 6356.752314245179;
  const cos = Math.cos(phi), sin = Math.sin(phi);
  // WGS84 surface point with outward normal (cos φ, sin φ), plus h along it.
  const scale = Math.hypot(a * cos, b * sin);
  const r = Math.hypot((a * a / scale + h) * cos, (b * b / scale + h) * sin);
  const [small, large] = ratios[h][latitude];
  return [
    { name: "WGS84", height: h, ratio: 1 },
    { name: "r − 6,356.766", height: r - 6356.766, ratio: small },
    { name: "r − 6,378.137", height: r - a, ratio: large },
  ];
}
