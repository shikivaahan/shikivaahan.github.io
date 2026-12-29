import assert from 'node:assert/strict';
import test from 'node:test';
import { run } from '../app/frames/model.ts';

test('a byte-preserving pop causes the next pop to release the live cell', () => {
  const t = run('Pop');
  assert.equal(t.bytesIntact, true);
  assert.deepEqual(t.steps.at(-1).stack, [{ id: 'A', byte: 7 }]);
  assert.equal(t.popped, 'A');
  assert.deepEqual(t.remaining, []);
});

test('equal depths and equal bytes conceal a replacement', () => {
  const good = run('Push, pop');
  const swapped = run('Pop, push');
  for (const t of [good, swapped]) {
    assert.equal(t.bytesIntact && t.balanced, true);
    assert.deepEqual(t.remaining, [{ id: 'A', byte: 7 }]);
  }
  assert.equal(good.protectedPrefix, true);
  assert.equal(swapped.protectedPrefix, false);
  assert.equal(good.popped, 'B');
  assert.equal(swapped.popped, 'C');
});

test('preserving the caller prefix alone can leave cleanup unfinished', () => {
  const t = run('Push');
  assert.equal(t.protectedPrefix, true);
  assert.equal(t.balanced, false);
  assert.deepEqual(t.remaining.map(f => f.id), ['A', 'B']);
});
