import test from 'node:test';
import assert from 'node:assert/strict';
import { compare } from '../app/axes/model.ts';

const values = output => output.map(row => row.cells.map(cell => cell.value));

test('square: the diagonal and grand total conceal a wrong off-diagonal', () => {
  const { dropped, kept } = compare(3, 3, 0);
  assert.deepEqual(values(dropped), [[-1, -1, -7], [5, -3, -2], [7, 3, -1]]);
  assert.deepEqual(values(kept), [[-1, 2, -1], [2, -3, 1], [1, 0, -1]]);
  assert.deepEqual(dropped.map(row => row.sum), [-9, 0, 9]);
});

test('offsetting the second row leaves centred data invariant but contaminates other rows without keepdims', () => {
  const shifted = compare(3, 3, 3);
  assert.deepEqual(values(shifted.kept), values(compare(3, 3, 0).kept));
  assert.deepEqual(shifted.dropped.map(row => row.sum), [-12, 6, 6]);
  assert.deepEqual(shifted.dropped[0].cells.map(cell => cell.source), [0, 1, 2]);
});

test('unequal non-singleton axes reject the bare vector', () => {
  const { dropped, kept } = compare(2, 3, 0);
  assert.equal(dropped, null);
  assert.deepEqual(values(kept), [[-1, 2, -1], [2, -3, 1]]);
});

test('a single row succeeds, a single column expands into pairwise differences', () => {
  assert.deepEqual(values(compare(1, 3, 0).dropped), [[-1, 2, -1]]);
  const { dropped, kept } = compare(3, 1, 0);
  assert.deepEqual(values(dropped), [[0, -6, -8], [6, 0, -2], [8, 2, 0]]);
  assert.deepEqual(values(kept), [[0], [0], [0]]);
});
