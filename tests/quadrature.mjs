import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { rates } from '../app/quadrature/branches.ts';
import { moments } from '../app/quadrature/moments.ts';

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
