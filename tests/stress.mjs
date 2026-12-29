import assert from 'node:assert/strict';
import test from 'node:test';
import { shear, sample } from '../app/stress/model.ts';

test('four times as many intervals doubles the sampled crack peak while the resultant approaches two', () => {
  const coarse = sample(4, 0);
  const fine = sample(2048, 0);
  assert.equal(sample(16, 0).peak, 2 * coarse.peak);
  assert.equal(fine.peak, 64);
  assert.equal(fine.exact, 2);
  assert.ok(coarse.force < fine.force && fine.force > 1.98 && fine.force < 2);
});

test('a fixed notch radius gives a finite upper bound and the midpoint sum resolves its force', () => {
  const radius = 1 / 32;
  assert.equal(shear(0, radius), 8);
  assert.ok(Math.abs(sample(32, radius).peak - 8 / Math.SQRT2) < 1e-12);
  const fine = sample(2048, radius);
  assert.ok(fine.peak > 7.93 && fine.peak < 8);
  const integral = (Math.sqrt(65) - 1) / 4;
  assert.ok(Math.abs(fine.exact - integral) < 1e-14);
  assert.ok(fine.force < integral && integral - fine.force < 0.000003);
});

test('each midpoint contributes its stress times the interval width', () => {
  assert.ok(Math.abs(sample(2, 0).force - (1 + 1 / Math.sqrt(3))) < 1e-14);
});
