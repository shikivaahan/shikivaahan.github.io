import test from 'node:test';
import assert from 'node:assert/strict';
import { apply, rodSteps } from '../app/krylov/rod.ts';

// Assemble each conductance as a contribution at both ends of a link.
function assemble(n) {
  const a = Array.from({ length: n }, () => Array(n).fill(0));
  for (let edge = 0; edge <= n; edge++) {
    const left = edge - 1, right = edge;
    if (left >= 0) a[left][left]++;
    if (right < n) a[right][right]++;
    if (left >= 0 && right < n) {
      a[left][right]--;
      a[right][left]--;
    }
  }
  return a;
}
const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
const multiply = (a, v) => a.map(row => dot(row, v));

test('every stencil column matches assembled conductances, including isolated interiors', () => {
  for (const n of [1, 2, 7, 18]) {
    const a = assemble(n);
    for (let i = 0; i < n; i++) {
      const basis = a.map((_, j) => Number(i === j));
      assert.deepEqual(apply(basis), multiply(a, basis));
    }
  }
});

test('the four line minimisations preserve earlier balances and reach the tent solution', () => {
  const a = assemble(7), steps = rodSteps();
  const b = [0, 0, 0, 1, 0, 0, 0];
  assert.deepEqual(steps.map(s => s.alpha), [0.5, 1, 1, 1]);
  for (const [k, step] of steps.entries()) {
    assert.deepEqual(step.q, multiply(a, step.d));
    assert.deepEqual(step.residual, multiply(a, step.next).map((v, i) => b[i] - v));
    for (let j = 0; j <= k; j++) {
      assert.equal(dot(steps[j].d, step.residual), 0);
      if (j < k) assert.equal(dot(steps[j].d, step.q), 0);
    }
  }
  assert.deepEqual(steps.at(-1).next, [0.5, 1, 1.5, 2, 1.5, 1, 0.5]);
});
