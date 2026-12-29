import test from 'node:test';
import assert from 'node:assert/strict';
import { sample } from '../app/river/tracer.ts';

test('even the complete lower records can coincide while middle records differ', () => {
  const near = sample('near', 'lower', 6);
  const far = sample('far', 'lower', 6);
  assert.deepEqual([near.flow, near.peak, near.height], [10, 6, 100]);
  assert.deepEqual([far.flow, far.peak, far.height], [10, 6, 100]);
  const middle = sample('near', 'middle', 6);
  assert.equal(middle.peak, 3);
  assert.equal(middle.flow, 10);
  assert.equal(far.middle, 6);
  assert.equal(sample('far', 'middle', 6).height, 0);
});

test('spring restores the missing volume but none of the tracer', () => {
  for (const station of ['middle', 'lower']) {
    const result = sample('spring', station, 9);
    assert.equal(result.lower, result.upper);
    assert.equal(result.peak, null);
    assert.equal(result.height, 0);
  }
});

test('varying transit time preserves 120 g in the whole downstream pulse', () => {
  for (const time of [4, 6, 9, 10]) {
    const { flow, height, halfWidth, peak } = sample('far', 'lower', time);
    assert.equal(peak, time);
    assert.equal(height * halfWidth * 60 * flow / 1000, 120);
  }
});
