type Row = [number, number, number];
type Matrix = [Row, Row, Row];

// Rows are starting remainders; columns are ending remainders.
function game(p: number, q: number): Matrix {
  return [[0, p, 1 - p], [1 - q, 0, q], [q, 1 - q, 0]];
}

export const A = game(0.495, 0.495);
export const B = game(0.095, 0.745);

function advance([x, y, z]: Row, m: Matrix): Row {
  const column = (j: number) => x * m[0][j] + y * m[1][j] + z * m[2][j];
  return [column(0), column(1), column(2)];
}

// Normalised diagonal cofactors of I - P, also valid for the two-turn kernel.
function stationary([a, b, c]: Matrix): Row {
  const x = (1 - b[1]) * (1 - c[2]) - b[2] * c[1];
  const y = (1 - a[0]) * (1 - c[2]) - a[2] * c[0];
  const z = (1 - a[0]) * (1 - b[1]) - a[1] * b[0];
  const sum = x + y + z;
  return [x / sum, y / sum, z / sum];
}

function score(shareA: number, beforeB: Row) {
  const winB = beforeB[0] * B[0][1] + (beforeB[1] + beforeB[2]) * B[1][2];
  const win = shareA * A[0][1] + (1 - shareA) * winB;
  return { beforeB, gain: 100 * (2 * win - 1) };
}

const isolated = stationary(B);
export function separate(shareA: number) {
  return score(shareA, isolated);
}

export function shared(shareA: number) {
  const mix = (i: number, j: number) => shareA * A[i][j] + (1 - shareA) * B[i][j];
  return score(shareA, stationary(game(mix(0, 1), mix(1, 2))));
}

// Immediately before B, the next two turns are B then A.
export const alternating = score(0.5, stationary([
  advance(B[0], A), advance(B[1], A), advance(B[2], A),
]));
