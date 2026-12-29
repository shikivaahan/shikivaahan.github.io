import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pieces } from '../app/spline/model.ts';

function near(value, expected) {
  assert.ok(Math.abs(value - expected) < 1e-12, `${value} != ${expected}`);
}

test('the original dips into the middle knot instead of rounding the summit', () => {
  const x = [0, 1, 2], y = [0, 1, 0];
  const [left, right] = pieces(x, y, 'original');
  assert.deepEqual([left.b, left.d, right.c, left.endSlope, right.b], [2, -1, -3, -1, 1]);
  const [a, b] = pieces(x, y, 'natural');
  assert.deepEqual([a.b, a.d, b.c, a.endSlope, b.b], [1.5, -0.5, -1.5, 0, 0]);
});

test('unequal widths distinguish upper from lower diagonal and exercise elimination', () => {
  const x = [0, 1, 3, 4], y = [0, 1, 0, 2];
  for (const method of ['original', 'natural']) {
    const curve = pieces(x, y, method);
    // Original forward values -3/2, 7/2. Direct inverse for natural: [6,-2;-2,6]/32.
    near(curve[1].c, method === 'original' ? -8 / 3 : -42 / 32);
    near(curve[2].c, method === 'original' ? 7 / 2 : 54 / 32);
    near(curve[0].c, 0);
    curve.forEach(({ a, b, c, d, h }, i) => {
      near(a, y[i]);
      near(a + b*h + c*h*h + d*h**3, y[i+1]);
      near(2*c + 6*d*h, 2*(curve[i+1]?.c ?? 0));
      if (method === 'natural' && curve[i+1]) near(b + 2*c*h + 3*d*h*h, curve[i+1].b);
    });
  }
});
