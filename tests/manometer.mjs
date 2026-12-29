import test from 'node:test';
import assert from 'node:assert/strict';
import { reading } from '../app/manometer/tilt.ts';

test('at 30 degrees each half division projects to half a millimetre', () => {
  const { distance, errors } = reading(30, 1);
  assert.ok(Math.abs(distance - 490 / 9.81) < 1e-10);
  assert.ok(Math.abs(errors.ruler ** 2 - 9.81 ** 2 / 6) < 1e-10);
  assert.ok(Math.abs(errors.tilt - 245 * Math.PI / 180) < 1e-10);
  assert.equal(errors.lower.toFixed(2), '228.04');
  assert.equal(errors.upper.toFixed(2), '262.47');
});

test('a vertical ruler has a second-order angular loss but no angular gain', () => {
  const { errors } = reading(90, 1);
  assert.equal(errors.tilt, 0);
  assert.ok(errors.lower < 245 - 2 * 9.81);
  assert.equal(errors.upper.toFixed(2), '264.62');
});

test('whole-degree designs depend on both the loss function and travel', () => {
  assert.equal(reading(7, 1).errors, null);
  for (const [limit, rms, worst] of [[1, 34, 30], [0.1, 10, 9], [0.01, 8, 8]]) {
    const choices = Array.from({ length: 83 }, (_, i) => {
      const { standard, lower, upper } = reading(i + 8, limit).errors;
      return { angle: i + 8, standard, bound: Math.max(245 - lower, upper - 245) };
    });
    assert.equal(choices.sort((a, b) => a.standard - b.standard)[0].angle, rms);
    assert.equal(choices.sort((a, b) => a.bound - b.bound)[0].angle, worst);
  }
});
