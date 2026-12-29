import test from 'node:test';
import assert from 'node:assert/strict';
import { mornings, tally, week } from '../app/minutes/model.ts';

test('the last second belongs to 04:04, the following minute does not', () => {
  assert.deepEqual(mornings.map(m => m.sales.length), [3, 0, 1, 0, 0]);
  const { total, active, open } = tally(week);
  assert.equal(total / active, 2);
  assert.equal(total / open, 0.8);
});

test('a gap and a closure have identical logs but different exposure', () => {
  assert.deepEqual(tally({ ...week, Tue: 'Closed' }), { total: 4, active: 2, covered: 4, open: 4, gaps: 0 });
  assert.deepEqual(tally({ ...week, Tue: 'Gap' }), { total: 4, active: 2, covered: 4, open: 5, gaps: 1 });
  assert.deepEqual(tally({ Tue: 'Gap', Thu: 'Closed', Fri: 'Gap' }), { total: 4, active: 2, covered: 2, open: 4, gaps: 2 });
});
