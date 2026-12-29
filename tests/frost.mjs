import assert from 'node:assert/strict';
import test from 'node:test';
import minima from '../app/frost/minima.json' with { type: 'json' };
import { compare, strongest } from '../app/frost/model.ts';

const early = minima.slice(0, 40);
const late = minima.slice(40);

test('complete KNMI Mays and fixed windows, including the four-day sensitivity check', () => {
  assert.equal(minima.length, 80);
  assert.ok(minima.every(row => row.length === 31 && row.every(Number.isInteger)));
  const first = compare(early, 11);
  const second = compare(late, 11);
  assert.deepEqual(first.counts, [4, 3, 4]);
  assert.deepEqual(second.counts, [4, 1, 0]);
  assert.equal(first.temperature.toFixed(2), '0.51');
  assert.equal(second.temperature.toFixed(2), '-0.05');
  assert.equal(first.standardError.toFixed(4), '0.0398');
  assert.equal(second.standardError.toFixed(4), '0.0356');
  assert.deepEqual(compare(early, 11, 4).counts, [4, 2, 3]);
  assert.deepEqual(compare(late, 11, 4).counts, [3, 1, 1]);
});

test('carry the earlier winner into later years without refitting', () => {
  const start = strongest(early);
  assert.equal(start, 16);
  assert.equal(compare(early, start).excess, 0.0625);
  assert.equal(compare(late, start).excess, -0.0125);
});

test('a freezing spell counts once; exactly zero is not frost', () => {
  const row = Array(31).fill(0);
  row[21] = row[25] = row[30] = -1;
  assert.deepEqual(compare([row, row], 22).counts, [0, 2, 2]);
});
