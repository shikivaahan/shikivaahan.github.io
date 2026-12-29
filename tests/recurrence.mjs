import test from 'node:test';
import assert from 'node:assert/strict';
import { routes } from '../app/recurrence/routes.ts';
import { experiment, isolate } from '../app/recurrence/experiment.ts';

test('the two copies of the degree-two perturbation meet at degree four', () => {
  assert.deepEqual(routes(0.75, 1), { via: 105/64, direct: -48/64, net: 57/64, allowance: 153/64 });
});

test('the finite difference of the recurrence agrees even at zero and endpoints', () => {
  for (let i = -16; i <= 16; i++) for (const sign of [-1, 1]) {
    const x = i / 16;
    const p2 = (3*x*x-1)/2 + sign;
    const p3 = (5*x*p2 - 2*x)/3;
    const p4 = (7*x*p3 - 3*p2)/4;
    const effect = p4 - (35*x**4 - 30*x*x + 3)/8;
    const { net, allowance } = routes(x, sign);
    assert.ok(Math.abs(effect-net) < 1e-14);
    assert.ok(Math.abs(net) <= allowance);
    assert.equal(allowance === Math.abs(net), x === 0);
  }
});

test('both point sweeps reproduce the compiled comparison at four degrees', () => {
  for (const [x, rows] of [
    [.75, [
      [8, 0, 2.43744e-14, 1.75512e-15],
      [16, 8.32667e-17, 4.49024e-12, 2.72580e-15],
      [32, 7.39941e-17, 2.09235e-7, 2.96510e-15],
      [64, 8.26330e-18, 637.194, 5.59820e-15],
    ]],
    [1 - 2**-53, [
      [8, 3.33067e-16, 1.56708e-13, 1.94432e-14],
      [16, 1.22125e-15, 1.29713e-10, 7.88788e-14],
      [32, 1.66533e-15, 1.22769e-4, 3.15277e-13],
      [64, 1.56541e-14, 1.54347e8, 1.25733e-12],
    ]],
  ]) {
    const run = experiment(x);
    for (const [k, actual, early, late] of rows) {
      const sample = run[k - 2];
      assert.deepEqual([sample.actual, sample.early, sample.late].map(v => +v.toPrecision(6)), [actual, early, late]);
    }
    for (const { actual, early, late } of run) assert.ok(actual <= late && late <= early);
  }
});

test('replay agrees at every prefix with the independent binomial sum', () => {
  const b = 2n ** 53n;
  for (const x of [.75, 1 - 2**-53]) {
    const X = BigInt(x * Number(b));
    let w = 1, v = x;
    for (const { k, actual } of experiment(x)) {
      const n = BigInt(k);
      let choose = 1n, sum = 0n;
      for (let j = 0n; j <= n; ++j) {
        sum += choose**2n * (X-b)**(n-j) * (X+b)**j;
        choose = choose * (n-j) / (j+1n);
      }
      const denominator = (2n*b)**n;
      const q = v * (x * ((2*k-1)/k)) - w * ((k-1)/k);
      const difference = BigInt(q * 2**100) * (denominator >> 100n) - sum;
      const reference = Math.abs(Number((difference << 120n) / denominator) / 2**120);
      assert.ok(Math.abs(reference - actual) < 2**-119);
      [w, v] = [v, q];
    }
  }
});

test('the first real defect gives a cancelling pair of paths, with no fresh charges', () => {
  const run = experiment(.75);
  assert.equal(run.find(s => s.actual !== 0).k, 9);
  assert.equal(run[7].actual, 2**-54);
  assert.equal(run.find(s => s.early >= 1).k, 55);
  const single = isolate();
  const via = (19/10) * (21/11) * .75**2;
  const direct = 10/11;
  assert.ok(Math.abs(single[2].effect * 2**54 + via - direct) < 1e-15);
  assert.ok(Math.abs(single[2].early * 2**54 - via - direct) < 1e-15);
  assert.equal(+single.at(-1).early.toPrecision(6), .609988);
  assert.equal(+single.at(-1).late.toPrecision(6), 1.11418e-17);
});
