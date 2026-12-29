import test from 'node:test';
import assert from 'node:assert/strict';
import { compare } from '../app/springs/motion.ts';

const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-13, `${a} vs ${b}`);

test('the first solve reads rest; the next reads a moving neighbour already one step ahead', () => {
  for (const h of [1, 1/2, 1/16]) {
    const { before, partial, split } = compare(1, h, false);
    const x = Math.sin(Math.SQRT2*h)/Math.SQRT2;
    near(before.right.x, 0);
    near(partial.left.x, x);
    near(partial.right.x, 0);
    near(partial.right.v, 1);
    near(split.right.x - x, x*(1-Math.cos(Math.SQRT2*h))/2);
    near(split.right.v - split.left.v, x*x);
  }
});

test('switching the loop permutes the states but cannot move the exact solution or drain energy', () => {
  for (const n of [1, 2, 4, 8, 16, 32]) {
    for (let k = 0; k <= 6*n; k++) {
      const { coupled, split, partial } = compare(k, 1/n, false);
      const other = compare(k, 1/n, true);
      near(coupled.left.x, Math.sin(k/n));
      near(coupled.right.v, Math.cos(k/n));
      assert.equal(coupled.extension, 0);
      assert.deepEqual(other.split.left, split.right);
      assert.deepEqual(other.split.right, split.left);
      for (const state of [coupled, split, partial, other.partial]) {
        const { left: {x, v}, right: {x: y, v: w} } = state;
        near(state.total, 1);
        near(state.total, (v*v+w*w)/2 + x*x + y*y - x*y);
        near(state.middle, (y-x)**2/2);
      }
    }
  }
});

test('at t=1 the split converges towards the coupled motion and matches order.py', () => {
  const gap = n => compare(n, 1/n, false).split.extension;
  assert.equal(gap(16).toFixed(5), '0.02189');
  assert.ok(Math.abs(gap(16)/gap(32)-2) < 0.01);
});
