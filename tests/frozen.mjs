import test from 'node:test';
import assert from 'node:assert/strict';
import { experiment } from '../app/frozen/model.ts';

test('append reaches the shallow copy but leaves the deep copy alone', () => {
  const [row, original, shallow, deep] = experiment('row["xs"].append(9)');
  assert.equal(row.dict, original.dict);
  assert.notEqual(row.dict, shallow.dict);
  assert.equal(row.xs, shallow.xs);
  assert.deepEqual(shallow.xs, [4, 9]);
  assert.deepEqual(deep.xs, [4]);
});

test('replacing a dictionary entry affects both aliases but neither copy', () => {
  assert.deepEqual(experiment('row["n"] = 2').map(view => view.n), [2, 2, 1, 1]);
  const [row, original, shallow, deep] = experiment('row["xs"] = [9]');
  assert.equal(row.xs, original.xs);
  assert.deepEqual(original.xs, [9]);
  assert.deepEqual(shallow.xs, [4]);
  assert.notEqual(shallow.list, deep.list);
  assert.notEqual(shallow.xs, deep.xs);
});

test('rebinding the name leaves even the original flag unchanged', () => {
  const [row, original] = experiment('row = {"n": 2, "xs": [9]}');
  assert.notEqual(row.dict, original.dict);
  assert.equal(original.n, 1);
  assert.deepEqual(original.xs, [4]);
});
