import test from 'node:test';
import assert from 'node:assert/strict';
import { thirds } from '../app/trust/thirds.ts';

test('nearest input is closer to zero; the exact product lands halfway', () => {
  for (const bits of [3, 53]) {
    const { numerator, denominator, position, residual, midpoint } = thirds(bits);
    assert.equal(position, 2 / 3);
    assert.equal(midpoint, 0.5);
    assert.equal(3n * numerator + denominator, 1n);
    assert.equal(residual, 1 / Number(denominator));
  }
});

test('the endpoints match the toy arithmetic and native separately rounded double', () => {
  assert.equal(thirds(3).numerator, -5n);
  const { numerator, denominator, residual } = thirds(53);
  const stored = Number(numerator) / Number(denominator);
  assert.equal(stored, -1 / 3);
  assert.equal(stored * 3 + 1, 0);
  assert.equal(residual / 2, 2 ** -55);
});
