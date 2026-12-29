import test from 'node:test';
import assert from 'node:assert/strict';
import { measure } from '../app/distance/measure.ts';

test('the coordinate pair separates the power rules but misses the octagon', () => {
  assert.deepEqual(measure(1, 0).diagonals, [4, 4]);
  assert.deepEqual(measure(4, 0).diagonals, [Math.SQRT2, Math.SQRT2]);
  assert.deepEqual(measure('octagon', 0), measure(2, 0));
});

test('the sheared pair exposes the octagon even though all sides still agree', () => {
  const octagon = measure('octagon', 1);
  assert.deepEqual(octagon.sides, [1, 2, 1, 2]);
  assert.deepEqual(octagon.diagonals, [4.5, 1]);
  assert.deepEqual(measure(2, 1).diagonals, [5, 1]);
});

test('reflected shears exchange the diagonals and preserve the Euclidean identity', () => {
  for (const shift of [0.25, 0.5, 0.75, 1]) {
    const { diagonals: [a, b] } = measure(2, shift);
    assert.equal(a + b, 4 + 2 * shift ** 2);
    for (const rule of [1, 2, 4, 'octagon']) {
      assert.deepEqual(measure(rule, -shift).diagonals, measure(rule, shift).diagonals.reverse());
    }
  }
});
