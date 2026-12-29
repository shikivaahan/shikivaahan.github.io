import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { rates } from '../app/quadrature/branches.ts';
import { moments } from '../app/quadrature/moments.ts';
import { advance, profile } from '../app/quadrature/rod.ts';

test('two homogeneous moments miss the zero rule and the doubled rule', () => {
  for (const scale of [0, 1, 2]) {
    const [line, bowl, flat] = moments(scale);
    assert.equal(line.sum, 0);
    assert.equal(bowl.sum, 0);
    assert.equal(flat.sum, 2 * scale);
    assert.deepEqual(bowl.parts, [scale / 3, -2 * scale / 3, scale / 3]);
  }
});

test('sine reduction matches the assembled heat solver, including one element', () => {
  const csv = readFileSync(new URL('../public/quadrature/spectrum.csv', import.meta.url), 'utf8');
  for (const row of csv.trim().split('\n').slice(1)) {
    const [n, w, slow, fast] = row.split(',').map(Number);
    const {first, limit} = rates(n, w);
    assert.ok(Math.abs(first / slow - 1) < 2e-10);
    assert.ok(Math.abs(limit * fast / (2 * n * n) - 1) < 2e-10);
  }
});

test('one free midpoint decays at the single-element rate', () => {
  const initial = Float64Array.of(0, 1, 0);
  for (const [w, rate] of [[1 / 3, 8], [1 / 2, 16], [3 / 5, 24]]) {
    const next = advance(initial, w, 0.07);
    assert.equal(next[0], 0);
    assert.equal(next[2], 0);
    assert.ok(Math.abs(next[1] - (1 - rate * 0.07)) < 1e-14);
  }
});

test('the same perturbed arch damps or buckles despite fourth-order slow rates', () => {
  const bend = u => Math.abs(u[15] - 2 * u[16] + u[17]);
  const initial = bend(profile(16, 1 / 3, 0.07, 0));
  assert.ok(bend(profile(16, 1 / 3, 0.07, 8)) < initial);
  assert.ok(bend(profile(16, 3 / 5, 0.07, 8)) > 1);
});
