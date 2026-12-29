// Leading thin-wall terms, N and mm. Both readings span the same gauge length.
const radius = 20;
const length = 1000;
const modulus = 45000;
const perimeter = 2 * Math.PI * radius;

export function compare(thickness: number, torqueNm: number) {
  const closed = perimeter * thickness * radius ** 2;
  const slit = perimeter * thickness ** 3 / 3;
  const load = torqueNm * 1000;
  const closedRate = load / (modulus * closed);
  const slitRate = load / (modulus * slit);
  return {
    ratio: closed / slit,
    closedAngle: closedRate * length,
    slitAngle: slitRate * length,
    // Tangential strain at the midline cancels when dw/ds = -R dθ/dz.
    slip: radius * slitRate * perimeter,
    closedStress: modulus * closedRate * radius,
    slitStress: modulus * slitRate * thickness,
  };
}
