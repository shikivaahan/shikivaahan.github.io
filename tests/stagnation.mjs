import test from 'node:test';
import assert from 'node:assert/strict';
import { recovery } from '../app/stagnation/recovery.ts';

test('slowing the local flow leaves the tunnel reference intact', () => {
  assert.deepEqual(recovery(20, 20), { reference: 240, rise: 0, cp: 0 });
  assert.deepEqual(recovery(20, 10), { reference: 240, rise: 180, cp: 0.75 });
  assert.deepEqual(recovery(20, 0), { reference: 240, rise: 240, cp: 1 });
});

test('halving tunnel speed quarters the stagnation rise; stopping removes the scale', () => {
  assert.deepEqual(recovery(10, 0), { reference: 60, rise: 60, cp: 1 });
  assert.deepEqual(recovery(0, 0), { reference: 0, rise: 0, cp: null });
});
