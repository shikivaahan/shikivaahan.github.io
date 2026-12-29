import test from 'node:test';
import assert from 'node:assert/strict';
import { edges, walk, equilibrium, counts } from '../app/thermometer/model.ts';

test('all eight-edge patterns against exhaustive spin assignments', () => {
  const valid = new Set();
  const vertices = [14, 24, 26, 39, 40, 50, 51];
  for (let spins = 0; spins < 128; spins++) {
    const sign = v => (spins >> vertices.indexOf(v)) & 1;
    valid.add(edges.reduce((mask, [u,v], i) => mask | ((sign(u) ^ sign(v)) << i), 0));
  }
  assert.equal(valid.size, 64);
  for (let mask = 0; mask < 256; mask++) {
    const { signs, loops } = walk(mask);
    assert.equal(loops.every(n => n % 2 === 0), valid.has(mask));
    if (valid.has(mask)) edges.forEach(([u,v], i) => {
      assert.equal(signs[u] !== signs[v], Boolean(mask & (1 << i)));
    });
  }
});

test('numbered graph agrees with experiments/thermometer/count.py and uniform independent spins', () => {
  assert.deepEqual(counts.slice(0, 5), [8, 304, 5720, 71280, 664184]);
  assert.equal(counts.reduce((sum, a) => sum + BigInt(a), 0n), 2n ** 57n);
  assert.equal(counts.reduce((sum, a, d) => sum + BigInt(a) * BigInt((2*d-61)**2), 0n), 61n * 2n ** 57n);
  assert.ok(Math.abs(equilibrium(100/99).tail - 0.23932227789517366) < 1e-12);
  assert.ok(Math.abs(equilibrium(0.7919115494796214).mean - 3) < 1e-12);
  assert.ok(Math.abs(equilibrium(1.3553641762349402).tail - 0.025) < 1e-12);
  assert.ok(Math.abs(equilibrium(0.4869795477005687).probabilities.slice(3).reduce((a,b)=>a+b) - 0.025) < 1e-12);
  assert.ok(Math.abs(equilibrium(Infinity).mean - 30.5) < 1e-12);
});
