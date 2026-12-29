import test from 'node:test';
import assert from 'node:assert/strict';
import { derivativeTrace } from '../app/contracts/trace.ts';

test('a shared store changes the second load, not the first numerator', () => {
  const safe = derivativeTrace(0.5, false);
  const shared = derivativeTrace(0.5, true);
  assert.equal(safe.polynomial, -1 / 8);
  assert.equal(safe.numerator, 9 / 8);
  assert.equal(shared.numerator, safe.numerator);
  assert.equal(safe.denominator, 3 / 4);
  assert.equal(shared.denominator, -17 / 64);
  assert.equal(shared.result, -72 / 17);
  assert.equal(shared.returnedZ, shared.result);
  assert.equal(safe.returnedZ, 0.5);
});

test('separate storage preserves the slope; overlap can be invisible at zero', () => {
  for (const z of [-0.5, -0.25, 0, 0.25, 0.5]) {
    assert.equal(derivativeTrace(z, false).result, 3 * z);
    const trace = derivativeTrace(z, true);
    const overwrite = 3 * z * (1 - z * z);
    assert.equal(trace.reload, overwrite);
    assert.equal(trace.result, overwrite / (1 - overwrite ** 2));
    assert.equal(trace.result === 3 * z, z === 0);
  }
});
