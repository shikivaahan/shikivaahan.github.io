import test from 'node:test';
import assert from 'node:assert/strict';
import { execute } from '../app/retry/ledger.ts';

test('same timeout, different costs of stopping and starting over', () => {
  for (const [action, expected] of [['stop', [0, 40]], ['B', [40, 80]], ['A', [40, 40]]]) {
    assert.deepEqual(['request', 'reply'].map(loss => execute(loss, action).transferred), expected);
  }
});

test('a lost acknowledgement replays the original result without a second transfer', () => {
  assert.deepEqual(execute('reply', 'A'), {
    before: { transferred: 40, record: 1 }, outcome: 'Replay receipt 1', transferred: 40,
  });
  assert.equal(execute('request', 'A').outcome, 'New receipt 1');
});

test('split writes can lose either safety or progress', () => {
  assert.deepEqual(execute('marker', 'A'), {
    before: { transferred: 0, record: 'reserved' }, outcome: 'Blocked by marker', transferred: 0,
  });
  assert.deepEqual(execute('debit', 'A'), {
    before: { transferred: 40, record: undefined }, outcome: 'New receipt 2', transferred: 80,
  });
});

test('expiry leaves the same retry state as crashing before the receipt write', () => {
  assert.equal(execute('expiry', 'stop').transferred, 40);
  assert.deepEqual(execute('expiry', 'A'), execute('debit', 'A'));
});
