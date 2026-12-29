import assert from 'node:assert/strict';
import test from 'node:test';
import { measure } from '../app/encoder/measure.ts';

test('one mark per turn can give an empty report even at full speed', () => {
  const m = measure(1, 1000, 1, 0);
  assert.equal(m.gated, 0);
  assert.equal(measure(1, 1000, 1, 0.5).gated, 60000);
  assert.equal(m.span, 1500);
  assert.equal(m.low, 40000);
  assert.equal(m.high, 40000);
});

test('the same edge cannot enter both adjoining gates', () => {
  for (const phase of [0, 0.5, 1]) {
    const m = measure(600, 1000, 1, phase);
    assert.equal(m.count, 400);
    assert.equal(m.step, 100);
  }
});

test('6,700 events trade fine count resolution for two or three ticks per gap', () => {
  const a = measure(6700, 1000, 1, 0);
  const b = measure(6700, 1000, 1, 0.9);
  assert.equal(a.count, 4466);
  assert.equal(b.count, 4467);
  assert.equal(Math.round(a.low), 29851);
  assert.equal(Math.round(a.high), 44776);
  const multi = measure(6700, 1000, 400, 0);
  assert.ok(multi.low > 39900 && multi.high < 40100);
});
