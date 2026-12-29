import test from 'node:test';
import assert from 'node:assert/strict';
import { join, strategies } from '../app/joins/model.ts';

const bags = {
  AA: ['r1 d1', 'r2 d1', '– d2'],
  AB: ['r1 d1', 'r2 d2'],
  AC: ['r1 d1', 'r2 –', '– d2'],
  '': ['– d1', '– d2'],
};

test('independent key groups and a final sweep match the full join, including empty receipts', () => {
  for (const [input, expected] of Object.entries(bags)) {
    for (const rule of ['sweep', 'shop']) {
      const result = join(input, rule);
      assert.deepEqual(result.rows.map(r => r.pair).sort(), expected);
      assert.deepEqual(result.missing, []);
      assert.equal(result.rows.some(r => r.extra), false);
    }
  }
});

test('the right row count can hide an unpaired coffee receipt', () => {
  const result = join('AA', 'fold');
  assert.deepEqual(result.missing, ['r2 d1']);
  assert.deepEqual(result.rows.filter(r => r.extra).map(r => r.pair), ['r2 –']);
  assert.equal(result.rows.length, 3);
});

test('local blanks, repeated blanks and a sale arriving late', () => {
  const extra = (input, rule) => join(input, rule).rows.filter(r => r.extra).map(r => r.pair).sort();
  assert.deepEqual(extra('AA', 'all'), ['r1 –', 'r2 –', '– d2']);
  assert.deepEqual(extra('AA', 'whole'), ['– d2']);
  assert.deepEqual(extra('AB', 'whole'), ['– d1', '– d2']);
  for (const rule of Object.keys(strategies)) {
    if (['whole','all','fold'].includes(rule)) assert.deepEqual(join('', rule).missing, bags['']);
  }
});
