import test from 'node:test';
import assert from 'node:assert/strict';
import { area, runs, trace } from '../app/bars/histogram.ts';

test('a shorter bar splits runs but equality leaves them joined', () => {
  assert.deepEqual(runs([2, 1, 5, 6, 5], 2), [
    { height: 2, start: 0, end: 1 }, { height: 2, start: 2, end: 5 },
  ]);
  assert.deepEqual(runs([2, 1, 5, 6, 5], 5), [{ height: 5, start: 2, end: 5 }]);
});

test('a taller interruption and a plateau keep the first start until the right edge', () => {
  const steps = trace([5, 6, 5, 5]);
  assert.deepEqual(steps.filter(s => s.action === 'pop').map(s => s.span), [
    { height: 6, start: 1, end: 2 }, { height: 5, start: 0, end: 4 },
  ]);
  assert.equal(area(steps.at(-1).best), 20);
});

test('all small histograms agree with direct maximisation over every interval', () => {
  function check(bars) {
    let max = 0;
    for (let i = 0; i < bars.length; i++) {
      let h = Infinity;
      for (let j = i; j < bars.length; j++) {
        h = Math.min(h, bars[j]);
        max = Math.max(max, h * (j - i + 1));
      }
    }
    const steps = trace(bars);
    const { best } = steps.at(-1);
    assert.equal(best ? area(best) : 0, max, String(bars));
    for (const { action, span } of steps) {
      if (action !== 'pop') continue;
      const { start, end, height } = span;
      assert.equal(Math.min(...bars.slice(start, end)), height);
      assert.ok(start === 0 || bars[start - 1] < height);
      assert.ok(end === bars.length || bars[end] < height);
    }
    if (bars.length < 6) for (let h = 0; h <= 3; h++) check([...bars, h]);
  }
  check([]);
});
