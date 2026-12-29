import test from 'node:test';
import assert from 'node:assert/strict';
import { energy, states, trajectory, update } from '../app/arrow/model.ts';

test('transferring weight preserves every energy and every downhill update', () => {
  for (const bias of [-2, -1, 0, 1, 2]) {
    assert.deepEqual(states.map((_, i) => energy(i, bias)), [1, -1, 1, -1]);
    assert.deepEqual(trajectory('Energy', bias), [0, 1, 1, 1, 1, 1]);
    for (const site of ['A', 'B']) {
      for (const i of states.keys()) {
        assert.equal(update(i, site, 'Energy', bias), update(i, site, 'Incoming', 0));
      }
    }
  }
});

test('opposite signed couplings traverse the same square in opposite directions', () => {
  assert.deepEqual(trajectory('Incoming', 2), [0, 1, 2, 3, 0, 1]);
  assert.deepEqual(trajectory('Incoming', -2), [0, 0, 3, 2, 1, 0]);
});

test('a missing incoming edge leaves its target unchanged', () => {
  assert.deepEqual(trajectory('Incoming', 1), [0, 1, 1, 1, 1, 1]);
  assert.deepEqual(trajectory('Incoming', -1), [0, 0, 3, 3, 3, 3]);
});
