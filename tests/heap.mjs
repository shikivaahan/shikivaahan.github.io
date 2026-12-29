import test from 'node:test';
import assert from 'node:assert/strict';
import { trace } from '../app/heap/trace.ts';

test('a better A displaces the root without erasing the stale child', () => {
  const { steps } = trace(false, false);
  assert.deepEqual(steps.find(s => s.best.A === 5).heap, [{ node: 'A', cost: 5 }, { node: 'A', cost: 10 }]);
  const last = steps.at(-1);
  assert.equal(last.event, 'stale');
  assert.deepEqual(last.popped, { node: 'A', cost: 10 });
  assert.equal(last.best.T, 6);
  assert.equal(steps.filter(s => s.edge?.from === 'A').length, 1);
});

test('both runs start at infinity; only rescanning A propagates the saving', () => {
  const fixed = trace(true, false).steps;
  const open = trace(true, true).steps;
  for (const steps of [fixed, open]) {
    assert.deepEqual(steps[0].best, { S: 0, A: Infinity, B: Infinity, T: Infinity });
    assert.equal(steps.find(s => s.popped?.node === 'T').popped.cost, 3);
  }
  assert.equal(fixed.at(-1).event, 'blocked');
  assert.deepEqual(fixed.at(-1).best, { S: 0, A: 2, B: 5, T: 3 });
  assert.deepEqual(open.at(-1).best, { S: 0, A: 1, B: 5, T: 2 });
  assert.deepEqual(open.filter(s => s.popped).map(s => s.popped.cost), [0, 2, 3, 5, 1, 2]);
});
