import assert from 'node:assert/strict';
import test from 'node:test';
import { arrivals, review, screen } from '../app/outlier/model.ts';

test('a thin archive defers and an exact hundredfold difference passes in either direction', () => {
  assert.equal(screen(1, [100, 200]), null);
  for (const value of [1, 10000]) assert.equal(screen(value, [80, 120, 90, 110]).flag, false);
  for (const value of [0.99, 10001]) assert.equal(screen(value, [80, 120, 90, 110]).flag, true);
});

test('later arrivals cannot revise an earlier live decision', () => {
  const live = review(arrivals);
  for (let n = 1; n <= arrivals.length; n++) {
    assert.deepEqual(review(arrivals.slice(0, n)), live.slice(0, n));
  }
  assert.deepEqual(live.map(r => r.median), [105, 107.5, 105, 107.5, 110, 115]);
  assert.deepEqual(live.map(r => r.flag), [true, false, false, false, false, true]);
  const audit = review(arrivals, true);
  assert.deepEqual(audit.map(r => r.median), [115, 125, 120, 115, 115, 115]);
  assert.deepEqual(audit.map(r => r.flag), [false, true, false, false, false, true]);
});

test('one planted scale error at a time in a rising series', () => {
  const clean = [110, 115, 120, 130, 140, 135];
  for (const [scale, hits] of [[0.001, 6], [0.01, 0], [0.1, 0], [1, 0], [10, 0], [100, 6], [1000, 6]]) {
    const caught = clean.filter((value, i) => {
      const batch = clean.slice();
      batch[i] = value * scale;
      return review(batch)[i].flag;
    });
    assert.equal(caught.length, hits, `factor ${scale}`);
  }
});
