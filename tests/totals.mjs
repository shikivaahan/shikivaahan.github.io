import assert from 'node:assert/strict';
import test from 'node:test';
import { costs, interval } from '../app/totals/model.ts';

test('the same three bills admit opposite rankings and a tie', () => {
  for (const c of [0, 100, 200, 300, 400]) {
    const { d, months, tuesday, friday } = costs(c);
    assert.deepEqual(months, [100000, 120000, 140000]);
    assert.equal(tuesday + friday, 4000);
    assert.equal(Math.sign(tuesday - friday), Math.sign(c - 200));
    assert.equal(100 * (200 + 400 + c + d), months[0]);
  }
});

test('a balanced run can reject the model but cannot distinguish rates', () => {
  assert.deepEqual(interval(5, 2000, 0), [0, 400]);
  assert.equal(interval(5, 2101, 100), null);
});

test('the same pound of uncertainty buys different precision', () => {
  assert.deepEqual(interval(6, 1800, 100), [50, 150]);
  assert.deepEqual(interval(10, 1000, 100), [90, 110]);
  assert.deepEqual(interval(0, 3000, 0), [100, 100]);
  assert.deepEqual(interval(10, 50, 100), [0, 15]);
});
