import test from 'node:test';
import assert from 'node:assert/strict';
import { replay } from '../app/replay/model.ts';

test('two distinct histories collapse to identical rows even as the last change takes effect', () => {
  const a = replay(12, 44, false), b = replay(7, 44, false);
  assert.deepEqual(a.stored, b.stored);
  assert.deepEqual(a.stored.map(row => row.seq), [41,44]);
  assert.deepEqual(a.actual, [12,25]);
  assert.deepEqual(b.actual, [7,25]);
  assert.deepEqual(a.rebuilt, [30,25]);
  assert.deepEqual(b.rebuilt, [30,25]);
});

test('keeping the second snapshot restores the state, not the lost changes', () => {
  for (const size of [7,12]) {
    assert.deepEqual(replay(size, 41, true).actual, [30,20]);
    assert.deepEqual(replay(size, 42, true).rebuilt, [30,20]);
    assert.deepEqual(replay(size, 43, true).rebuilt, [size,20]);
    const end = replay(size, 44, true);
    assert.deepEqual(end.stored.map(row => row.seq), [41,43,44]);
    assert.deepEqual(end.rebuilt, [size,25]);
  }
});
