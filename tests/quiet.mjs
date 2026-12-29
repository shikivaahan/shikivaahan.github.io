import test from 'node:test';
import assert from 'node:assert/strict';
import { silence } from '../app/quiet/model.ts';

test('unmade visits contribute nothing, even with perfect detection', () => {
  assert.deepEqual(silence(.75, 1, 1, 0), {
    independent: 1, shared: 1, freshPresence: .75, sharedPresence: .75,
  });
});

test('four visits, one chance to have the right conditions versus four', () => {
  const result = silence(.5, 0, 1, 4);
  assert.equal(result.freshPresence, 1 / 17);
  assert.equal(result.sharedPresence, 1 / 3);
});

test('two walks: enumerate AA, AB, BA, BB and condition on silence', () => {
  const result = silence(.75, .25, .75, 2);
  assert.equal(result.independent, (9 + 3 + 3 + 1) / 64);
  assert.equal(result.shared, (9 + 1) / 32);
  assert.equal(result.sharedPresence, 15 / 31);
  assert.equal(result.freshPresence, 3 / 7);
});

test('same detection in both conditions removes any dependence', () => {
  for (const p of [0, .25, .65, 1]) {
    const result = silence(.8, p, p, 6);
    assert.equal(result.sharedPresence, result.freshPresence);
    if (p === 0) assert.equal(result.sharedPresence, .8);
    if (p === 1) assert.equal(result.sharedPresence, 0);
  }
});
