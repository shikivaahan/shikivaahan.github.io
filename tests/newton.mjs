import test from 'node:test';
import assert from 'node:assert/strict';
import { trace } from '../app/newton/iteration.ts';

test('the two intercepts repeat exactly, but neither residual vanishes', () => {
  const path = trace(0, false);
  assert.deepEqual(path.map(p => p.x), [0, 1, 0, 1, 0, 1]);
  assert.deepEqual(path.map(p => p.y), [2, 1, 2, 1, 2, 1]);
});

test('the simplified answer agrees away from the cycle and the return shrinks', () => {
  const path = trace(0.1, false);
  for (const [i, { x }] of path.slice(0, -1).entries()) {
    assert.ok(Math.abs(path[i+1].x - (2*x**3 - 2)/(3*x*x - 2)) < 1e-14);
  }
  assert.ok(path[4].x > 0 && path[4].x < path[2].x && path[2].x < 0.1);
});

test('starting at the left endpoint recovers the bracketed root', () => {
  const path = trace(-2, false);
  assert.equal(path[1].x, -1.8);
  assert.ok(Math.abs(path[5].x + 1.76929235423863) < 1e-13);
  assert.ok(Math.abs(path[5].f) < 1e-13);
});

test('full Newton for least squares finds the positive stationary point with nonzero residual', () => {
  const path = trace(0, true);
  assert.equal(path[1].x, 1);
  assert.ok(Math.abs(path[2].x - 6/7) < 1e-15);
  const a = Math.sqrt(2/3);
  assert.ok(Math.abs(path[5].x - a) < 1e-12);
  assert.ok(Math.abs(path[5].y) < 1e-11);
  assert.ok(Math.abs(path[5].f - (2 - 4*a/3)) < 1e-12);
});
