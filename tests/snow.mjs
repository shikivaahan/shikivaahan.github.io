import assert from 'node:assert/strict';
import test from 'node:test';
import { green, infrared, pair, survival } from '../app/snow/ice.ts';

test('one millimetre: optical constants attenuate power, not field amplitude', () => {
  assert.ok(Math.abs(survival(green, 1) - 0.9999363) < 1e-7);
  assert.ok(Math.abs(survival(infrared, 1) - 0.1259913) < 1e-7);
});

test('short paths dominate equal-power mixtures even at fixed mean distance', () => {
  let previous = survival(infrared, 1);
  assert.equal(pair(infrared, 0).mean, previous);
  for (let i = 1; i <= 18; i++) {
    const { short, long, mean } = pair(infrared, i / 20);
    assert.ok(mean > previous && short > mean && long < mean);
    assert.ok(Math.abs(short * long - survival(infrared, 2)) < 1e-14);
    previous = mean;
  }
  assert.ok(Math.abs(previous - 0.41621) < 1e-5);
  assert.ok(pair(green, 0.9).mean - survival(green, 1) < 2e-9);
});
