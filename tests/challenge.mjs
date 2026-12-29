import test from 'node:test';
import assert from 'node:assert/strict';
import { stratum } from '../app/challenge/model.ts';

test('overlap bounds and attainable outcomes agree with every pair of four-item answer sheets', () => {
  const nBits = x => x.toString(2).split('1').length - 1;
  for (const right of [false, true]) {
    const outcomes = new Map();
    for (let n = 0; n < 16; n++) for (let c = 0; c < 16; c++) {
      const key = `${nBits(n)},${nBits(c)}`;
      const w = nBits(c & ~n), l = nBits(n & ~c);
      if (!outcomes.has(key)) outcomes.set(key, new Map());
      outcomes.get(key).set(nBits(n & c), right ? [l, w] : [w, l]);
    }
    for (const [key, expected] of outcomes) {
      const [neutral, challenge] = key.split(',').map(Number);
      const group = stratum(4, neutral, challenge, right);
      const actual = new Map();
      for (let k = group.min; k <= group.max; k++) {
        const { rows, wins, losses } = group.pair(k);
        assert.equal(rows.filter(r => r.neutral !== right).length, neutral);
        assert.equal(rows.filter(r => r.challenge !== right).length, challenge);
        actual.set(k, [wins, losses]);
      }
      assert.deepEqual(actual, expected);
    }
  }
});
