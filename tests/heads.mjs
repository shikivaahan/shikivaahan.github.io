import assert from 'node:assert/strict';
import test from 'node:test';
import { attention } from '../app/heads/attention.ts';

test('editing coordinate two leaves the sliced first head fixed, but shifts both dense heads', () => {
  const sliced = attention(1, false);
  assert.deepEqual(sliced.first, attention(-1, false).first);
  assert.equal(sliced.difference, 0);
  const dense = attention(1, true);
  const p = Math.exp(2) / (1 + Math.exp(2));
  assert.ok(Math.abs(dense.first.weightB - p) < 1e-14);
  assert.equal(dense.second.weightB, 0.5);
  assert.ok(Math.abs(dense.sum - (p + 0.5)) < 1e-14);
  assert.ok(Math.abs(dense.difference - (p - 0.5)) < 1e-14);
});

test('negating the edit swaps dense heads and reverses only the difference', () => {
  for (const t of [0.1, 0.5, 1.5, 2]) {
    const a = attention(t, true);
    const b = attention(-t, true);
    assert.deepEqual(a.first, b.second);
    assert.equal(a.sum, b.sum);
    assert.equal(a.difference, -b.difference);
  }
});
