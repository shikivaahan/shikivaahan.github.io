import test from 'node:test';
import assert from 'node:assert/strict';
import { schedule } from '../app/parallel/queue.ts';

test('simultaneous requests accumulate more wait than wall time', () => {
  const run = schedule(0, true);
  assert.equal(run.elapsed, 8);
  assert.equal(run.wait, 28);
  assert.deepEqual(run.calls.map(c => c.start), [0, 1, 2, 3, 4, 5, 6, 7]);
});

test('shifted requests occupy the shared library one at a time', () => {
  const run = schedule(0.75, true);
  assert.equal(run.wait, 7);
  assert.equal(run.elapsed, 8);
  assert.equal(schedule(1, true).wait, 0);
  assert.equal(schedule(1.25, true).elapsed, 9.75);
});

test('private copies allow overlap without changing request times', () => {
  const run = schedule(0.25, false);
  assert.equal(run.wait, 0);
  assert.equal(run.elapsed, 2.75);
  assert.equal(run.calls[6].start, 1.5);
});
