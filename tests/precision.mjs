import test from 'node:test';
import assert from 'node:assert/strict';
import { firstStep, accumulate } from '../app/precision/arithmetic.ts';

test('the first rounded update repeats all day on both sides of half a spacing', () => {
  for (const n of [1, 128, 256, 512, 875, 876, 1024, 131072]) {
    const { request, stored } = firstStep(n);
    assert.ok(Math.abs(request-0.21384*2048/n) < request*1e-7);
    assert.equal(stored, Math.round(request));
    assert.equal(n*stored/2048, accumulate(n).naive);
  }
  assert.equal(firstStep(875).stored, 1);
  assert.equal(firstStep(876).stored, 0);
});
