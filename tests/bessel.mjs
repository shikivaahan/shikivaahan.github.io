import assert from 'node:assert/strict';
import test from 'node:test';
import { samples } from '../app/bessel/prefix.ts';

test('weights integrate polynomials on the half turn through degree 2n−1', () => {
  for (const n of [2, 8, 32, 128]) {
    const { cells } = samples(n, false);
    for (let k = 0; k < 2*n; k++) {
      const moment = cells.reduce((sum, c) => sum + c.width*(c.angle/Math.PI)**k, 0);
      assert.ok(Math.abs(moment - 1/(k+1)) < 1e-13);
    }
  }
});

test('SciPy reference averages at x=0: only the prefix rule changes with order', () => {
  for (const [n, ascending, descending] of [[8, 0.21289, -0.52520], [32, 0.33255, -0.41474], [128, 0.36356, -0.38436]]) {
    for (const reverse of [false, true]) {
      const { cells, correct, altered } = samples(n, reverse);
      assert.ok(Math.abs(correct) < 1e-14);
      assert.ok(Math.abs(altered - (reverse ? descending : ascending)) < 5e-6);
      assert.ok(Math.abs(cells.at(-1).prefix - Math.PI) < 1e-13);
      assert.equal(cells[0].prefix, 2*cells[0].width*cells[0].angle);
    }
  }
});
