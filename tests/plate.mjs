import test from 'node:test';
import assert from 'node:assert/strict';
import { profiles, resolveEdge } from '../app/plate/forces.ts';

test('constant twist leaves only the two opposite endpoint forces', () => {
  const { nodes } = resolveEdge(profiles.Uniform, 1);
  assert.deepEqual(nodes.map(n => n.up), [4, 0, 0, 0, 0]);
  assert.deepEqual(nodes.map(n => n.down), [0, 0, 0, 0, 4]);
});

test('a rising twist lifts each join, a falling twist pushes it down', () => {
  assert.deepEqual(resolveEdge(profiles.Rising, 1).nodes.map(n => n.net), [2, 1, 1, 1, -5]);
  assert.deepEqual(resolveEdge(profiles.Falling, 1).nodes.map(n => n.net), [5, -1, -1, -1, -2]);
});

test('arrows plus remaining couples preserve work throughout both transitions', () => {
  const v = [0.001, -0.002, 0.003, 0.002, 0.004];
  for (const twist of Object.values(profiles)) {
    const work = twist.reduce((sum, t, i) => sum + t * (v[i] - v[i + 1]), 0);
    for (const p of [0, .21, .5, .76, 1]) {
      const { nodes, resolved } = resolveEdge(twist, p);
      const forceWork = nodes.reduce((sum, n, i) => sum + (n.up - n.down) * v[i], 0);
      assert.ok(Math.abs(forceWork + work * (1 - resolved) - work) < 1e-14);
      assert.ok(Math.abs(nodes.reduce((sum, n) => sum + n.up - n.down, 0)) < 1e-12);
    }
  }
});
