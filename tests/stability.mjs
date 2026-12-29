import assert from 'node:assert/strict';
import test from 'node:test';
import { section } from '../app/stability/region.ts';
import { energy, gain } from '../app/models.ts';

function peak(x, y) {
  let max = 0;
  for (let k = 0; k < 2000; k++) {
    max = Math.max(max, Math.hypot(x, y));
    [x, y] = [0.99*(x+y), 0.99*y];
  }
  return max;
}

test('each exact endpoint just touches the stop, and crossing it violates clearance', () => {
  for (const x of [-100, -99.99, -94, -20, 0, 20, 94, 99.99, 100]) {
    const { low, high, step } = section(x);
    assert.ok(Math.abs(peak(x, low)-100) < 1e-9);
    assert.ok(Math.abs(peak(x, high)-100) < 1e-9);
    assert.ok(peak(x, high + 0.001) > 100);
    assert.ok(peak(x, low - 0.001) > 100);
    assert.ok(Math.abs(0.99**step*Math.hypot(x+step*high, high)-100) < 1e-9);
  }
  assert.equal(section(0).step, 99);
  assert.ok(section(0).high > 100/gain(0.99,99));
});

test('the quadratic certificate is inscribed in the safe set and has constant cost', () => {
  const level = energy(0.99, 0, section(0).certHigh);
  assert.ok(Math.abs(section(0).certHigh-1.015) < 0.001);
  for (let x = -99; x <= 99; x++) {
    const { low, high, certLow, certHigh } = section(x);
    assert.ok(low < certLow && certLow < certHigh && certHigh < high);
    for (const y of [certLow, certHigh]) assert.ok(Math.abs(energy(0.99, x, y) - level) < 1e-7);
  }
});
