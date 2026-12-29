import { test } from 'node:test';
import assert from 'node:assert/strict';
import { discharge } from '../app/storage/model.ts';

test('equal useful energy can require twice the stack rating', () => {
  const flat = discharge('Steady', 200, 67.2);
  const short = discharge('Short', 400, 67.2);
  for (const result of [flat, short]) {
    assert.equal(result.demandKWh, 50.4);
    assert.equal(result.requiredKWh, 67.2);
    assert.equal(result.missedKWh, 0);
    assert.equal(result.remainingKWh, 0);
  }
  assert.equal(flat.requiredW, 200);
  assert.equal(short.requiredW, 400);
});

test('clipping reserves auxiliary power and leaves unused charge', () => {
  const short = discharge('Short', 300, 70);
  assert.equal(short.spans[1].output, 240);
  assert.equal(short.missedKWh, 7.56);
  assert.equal(short.remainingKWh, 11.2);
  assert.equal(discharge('Short', 300, 110).missedKWh, 7.56);
});

test('longer peak drains the last charge partway through a block', () => {
  const long = discharge('Long', 400, 70);
  assert.equal(long.requiredKWh, 89.6);
  assert.equal(long.requiredW, 400);
  assert.equal(long.spans[2].stop, 231);
  assert.equal(long.remainingKWh, 0);
  assert.equal(long.missedKWh, (21 * 330 + 84 * 90) / 1000);
  assert.equal(discharge('Long', 500, 70).missedKWh, long.missedKWh);
});
