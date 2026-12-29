import test from 'node:test';
import assert from 'node:assert/strict';
import { stint } from '../app/tyres/model.ts';

test('matching lap times preserve the joint maximum, not a tie', () => {
  const { laps, catchLap } = stint(0);
  const peak = Math.max(...laps.map(row => row.gap));
  assert.deepEqual(laps.filter(row => row.gap === peak).map(row => row.lap), [10, 11]);
  assert.deepEqual(laps[10], { lap: 11, before: 220, change: 0, gap: 220 });
  assert.equal(catchLap, 21);
  assert.equal(laps[20].gap, 0);
});

test('a head start can put zero strictly between two timing readings', () => {
  const { laps, catchLap } = stint(300);
  assert.equal(catchLap, 27);
  assert.deepEqual(laps[26], { lap: 27, before: 40, change: -64, gap: -24 });
  for (const { lap, gap } of laps) assert.equal(gap, 300 + 2 * lap * (21 - lap));
});
