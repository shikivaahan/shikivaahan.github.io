export function ticksPerSecond(h: number, keepSpeed: boolean) {
  return keepSpeed ? 2 / h : 2 / (h * h);
}

// Exact law after n complete ticks. A tick is the number of heads minus one.
export function walk(h: number, keepSpeed: boolean, n = ticksPerSecond(h, keepSpeed)) {
  let mass = 4 ** -n; // all-right path; maximum n here is 128
  let tail = 0;
  const points = Array.from({ length: 2 * n + 1 }, (_, k) => {
    const point = { x: (n - k) * h, mass };
    if (point.x >= 4) tail += mass;
    mass *= (2 * n - k) / (k + 1);
    return point;
  });
  return { n, points, tail, width: h * Math.sqrt(n / 2), reach: n * h };
}

// One reproducible release. The two high bits of each xorshift32 word are
// the coin pair: 00 = TT, 01 = TH, 10 = HT, 11 = HH.
export function release(seed: number) {
  let state = seed;
  return Array.from({ length: 64 }, () => {
    const positions = [0];
    const coins = Array.from({ length: 8 }, () => {
      state ^= state << 13;
      state ^= state >>> 17;
      state ^= state << 5;
      const pair = state >>> 30;
      positions.push(positions.at(-1)! + ((pair >> 1) + (pair & 1) - 1) / 2);
      return ["TT", "TH", "HT", "HH"][pair];
    });
    return { positions, coins };
  });
}

export function front(h: number, keepSpeed: boolean, time: number) {
  const rate = ticksPerSecond(h, keepSpeed);
  const tick = Math.floor(time * rate);
  const speed = rate * h;
  return { rate, tick, speed, x: speed * time, arrival: 4 / speed };
}

// x and distance travelled are in wavelengths. Choose Dk²t = 1 at half a wavelength.
export function stripes(x: number, travel: number) {
  const left = Math.cos(2 * Math.PI * (x + travel)) / 2;
  const right = Math.cos(2 * Math.PI * (x - travel)) / 2;
  const diffusion = Math.cos(2 * Math.PI * x) * Math.exp(-2 * travel);
  return { left, right, sum: left + right, diffusion };
}
