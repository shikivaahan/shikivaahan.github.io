// Base corners in reading order (+y first), then the apex.
export type Values = readonly [number, number, number, number, number];

export function row(v: number): Values {
  const top = (1 + v) / 4;
  const bottom = (1 - v) / 4;
  return [-top, top, -bottom, bottom, 0];
}

function apply(weights: Values, values: Values) {
  return weights.reduce((sum, weight, i) => sum + weight * values[i], 0);
}

export function chord(values: Values, v: number, z: number) {
  const [nw, ne, sw, se, apex] = values;
  const q = 1 - z;
  // Each endpoint lies on a triangular face. Interpolate along the base
  // edge first, then up the line to the apex, independently of the row.
  const side = (north: number, south: number) =>
    q * (south + (north - south) * (1 + v) / 2) + z * apex;
  return {
    left: side(nw, sw), right: side(ne, se),
    slope: apply(row(v), values), frozen: apply(row(0), values),
  };
}
