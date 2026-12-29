import test from 'node:test';
import assert from 'node:assert/strict';
import { schedule } from '../app/parallel/queue.ts';
import { activity, execute, uneven, uniform } from '../app/parallel/batch.ts';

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

test('fifteen contested transfers erase the overlap at unit cost', () => {
  assert.equal(execute('Serial', uniform, 2).elapsed, 32);
  for (const cost of [0, 1, 2]) {
    const run = execute('Threads', uniform, cost);
    assert.equal(run.transfers, 15);
    assert.equal(run.elapsed, 17 + 15 * cost);
    const calls = run.lanes.flatMap(l => l.visits).sort((a, b) => a.enter - b.enter);
    calls.forEach((v, i) => assert.equal(v.enter, 1 + i * (1 + cost)));
  }
});

test('job ownership and ordered results survive unequal durations', () => {
  const isolated = execute('Processes', uneven, 2);
  assert.deepEqual(isolated.finishes, [10, 20, 2, 4, 2, 4, 2, 4]);
  assert.equal(isolated.wait, 0);
  const shared = execute('Threads', uneven, 0);
  assert.deepEqual(shared.lanes[2].visits.map(v => v.flight), [2, 4, 6]);
  assert.deepEqual(shared.finishes, [16, 17, 4, 5, 8, 9, 12, 13]);
});

test('waiting ends before a charged transfer and the next flight claims its slot immediately', () => {
  const run = execute('Threads', uniform, 2);
  const lane = run.lanes[1];
  assert.deepEqual([0, 1, 2, 3.5, 4, 5, 17, 47].map(t => activity(lane, t)),
    ['2 · local', '2 · wait', '2 · transfer', '2 · transfer', '2 · SPICE', '2 · local', '6 · local', 'Done']);
});
