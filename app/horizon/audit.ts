// leo-dynamics e070382, docs/numerical-audit/evidence/post-remediation-study.json
// results.fixed-full-{step}-{zero,30um}.final_sample: J2000 metres [1:4]
// and unit attitude quaternion [7:11]. Retain binary64 round-trip precision.
const endpoints = [
  [
    [5442940.106854923, -3282786.5454033385, -2342452.3936332893, -0.04925912128691074, 0.6238978253816844, -0.7419143832558224, 0.24059943967553055],
    [5442940.106854922, -3282786.5454033404, -2342452.39363329, -0.04925912115061764, 0.623897825420827, -0.741914383223072, 0.2405994397029235],
  ],
  [
    [5442930.207033413, -3282805.3592139506, -2342467.0439218697, -0.5650128392466615, -0.7536286349794358, -0.11293161951893588, -0.3163081114013503],
    [5442930.207033414, -3282805.3592139506, -2342467.0439218683, -0.5650128392898015, -0.753628634927759, -0.11293161953594749, -0.31630811144134047],
  ],
  [
    [5442932.750615729, -3282799.0324291484, -2342462.0753111653, -0.8702759485478574, -0.10895465473408109, -0.1830360248261193, -0.4441243859627123],
    [5442932.750615767, -3282799.0324290153, -2342462.0753110824, -0.870275949064036, -0.10895463934270194, -0.18303602783814632, -0.44412438748578814],
  ],
];

export function separation(a: number[], b: number[]) {
  const position = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  // Quaternion chord lengths resolve tiny rotations that acos(dot) loses.
  // Taking the shorter chord also makes q and -q equivalent.
  let minus = 0, plus = 0;
  for (let i = 3; i < 7; i++) {
    minus += (a[i] - b[i]) ** 2;
    plus += (a[i] + b[i]) ** 2;
  }
  const angle = 4 * Math.atan2(Math.sqrt(Math.min(minus, plus)), Math.sqrt(Math.max(minus, plus)));
  return { position, angle };
}

export function comparisons(grid: number) {
  const [a, b] = endpoints[grid], [c, d] = endpoints[grid + 1];
  return {
    coarse: separation(a, b), fine: separation(c, d),
    original: separation(a, c), moved: separation(b, d),
  };
}

// SENSITIVITY.md: nominal position U (m), SO(3) U (rad), worst sampled so far.
const margins = {
  box: [[2.5417e-6, 2.6253e-9], [9.6117e-6, 5.4422e-9], [1.5682e-5, 6.6258e-9], [3.9664e-5, 1.8238e-8]],
  sail: [[9.859e-6, 1.0396e-8], [3.7223e-5, 7.7903e-8], [5.9111e-5, 8.2187e-8], [1.3055e-4, 2.7268e-5]],
  stress: [[4.4167e-5, 8.4768e-7], [0.00032355, 0.00021001], [0.036063, 0.0040936], [19.004, 3.9708]],
};

export function horizons(id: keyof typeof margins) {
  return margins[id].map(([position, radians], i) => ({
    hours: [1, 2, 3, 6][i], position, degrees: radians * 180 / Math.PI,
  }));
}
