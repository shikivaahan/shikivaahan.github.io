import assert from 'node:assert/strict';
import test from 'node:test';
import { A, B, alternating, separate, shared } from '../app/mixing/games.ts';

function close(x, y) {
  assert.ok(Math.abs(x - y) < 1e-10, `${x} vs ${y}`);
}

test('one score changes the sign; two scores preserve the weighted losses', () => {
  assert.deepEqual(A[0], [0, .495, .505]);
  assert.deepEqual(B, [[0, .095, .905], [.255, 0, .745], [.745, .255, 0]]);
  close(shared(0).gain, -0.869528669358);
  close(shared(1).gain, -1);
  close(shared(.5).beforeB[0], 49 / 142);
  close(shared(.5).gain, 1.570422535211);
  for (const r of [0, .1, .5, .9, 1]) {
    close(separate(r).gain, r * shared(1).gain + (1 - r) * shared(0).gain);
  }
});

test('direct propagation from zero agrees with stationary results, including the phase before B', () => {
  function step([x, y, z], r) {
    const p = .095 + .4 * r;
    const q = .745 - .25 * r;
    return [y * (1 - q) + z * q, z * (1 - q) + x * p, x * (1 - p) + y * q];
  }
  for (const r of [0, .25, .5, .8, 1, null]) {
    let mass = [1, 0, 0];
    for (let i = 0; i < 250; i++) {
      mass = r === null ? step(step(mass, 0), 1) : step(mass, r);
    }
    const result = r === null ? alternating : shared(r);
    mass.forEach((p, i) => close(result.beforeB[i], p));
  }
  close(alternating.gain, -.67375554459);
});
