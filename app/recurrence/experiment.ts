// The two positive binary64 points used in the article. Integer arithmetic
// keeps even errors smaller than a single spacing of the result observable.
const B = 2n ** 53n;
const grid = 2n ** 90n;
const abs = (n: bigint) => n < 0n ? -n : n;
const up = (n: bigint, d: bigint) => (n + d - 1n) / d;

// With u = 1/B, the left term passes through four charges (division,
// coordinate, lag product, subtraction), the right through three. At these
// points the underflow floor never binds. Expand (1+u)^m - 1 over B^4.
const leftCharge = (B + 1n) ** 4n - B ** 4n;
const rightCharge = ((B + 1n) ** 3n - B ** 3n) * B;

export function experiment(x: number) {
  const X = BigInt(x * Number(B));
  // At entry both lag numerators share denominator D, initially B.
  // Error radii instead count multiples of 2^-90, rounded up at each step.
  let D = B, p0 = B, p1 = X;
  let q0 = 1, q1 = x;
  let early0 = 0n, early1 = 0n, late0 = 0n, late1 = 0n;
  let older: bigint[] = [], last: bigint[] = [];
  const defects: bigint[] = [];
  const samples = [];
  for (let k = 2; k <= 64; ++k) {
    const den = BigInt(k) * B;
    const a = BigInt(2 * k - 1) * X;
    const d = BigInt(k - 1) * B;
    const nextD = D * den;
    const p = a * p1 - d * p0;
    const local = (recent: bigint, prior: bigint) => {
      const y = abs(p1) * grid + recent * D;
      const z = abs(p0) * grid + prior * D;
      return up(leftCharge * a * y + rightCharge * d * z, nextD * B ** 4n);
    };
    const early = up(a * early1 + d * early0, den) + local(early1, early0);
    defects.push(local(late1, late0));
    const row = [];
    let sum = 0n;
    for (let j = 0; j < last.length; ++j) {
      const g = a * last[j] - d * (older[j] ?? 0n);
      row.push(g);
      sum += abs(g) * defects[j];
      last[j] *= den; // rescale before it becomes the older lag
    }
    row.push(nextD);
    const late = up(sum, nextD) + defects[k - 2];

    // Independent binary64 replay. Convert the stored dyadic to an integer
    // BEFORE subtracting the exact reference. B^3 covers every significand
    // at both points. Only the display conversion discards low bits.
    const q = q1 * (((2 * k - 1) / k) * x) - ((k - 1) / k) * q0;
    const delta = abs(BigInt(q * 2 ** 159) * nextD - p * B ** 3n);
    const actual = Number(delta / nextD) / 2 ** 159;
    samples.push({ k, actual, early: Number(early) / Number(grid), late: Number(late) / Number(grid) });
    q0 = q1; q1 = q;
    p0 = p1 * den; p1 = p; D = nextD;
    older = last; last = row;
    early0 = early1; early1 = early;
    late0 = late1; late1 = late;
  }
  return samples;
}

// Counterfactual: keep just the first nonzero local defect at x=3/4.
// No rounding charges after degree nine. Track *signed* response separately.
export function isolate() {
  let old = 0, effect = -(2 ** -54), oldLimit = 0, limit = -effect;
  const samples = [];
  for (let k = 9; k <= 64; ++k) {
    samples.push({ k, early: limit, late: Math.abs(effect), effect });
    const a = (2 * k + 1) * 0.75 / (k + 1), d = k / (k + 1);
    [old, effect] = [effect, a * effect - d * old];
    [oldLimit, limit] = [limit, a * limit + d * oldLimit];
  }
  return samples;
}
