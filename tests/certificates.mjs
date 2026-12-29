import test from 'node:test';
import assert from 'node:assert/strict';
import { projection } from '../app/certificates/bounds.ts';

test('the two caller guarantees at exact input, including a collapsed strip', () => {
  const general = projection(0, 4, 1, 1);
  assert.equal(general.w, 7);
  assert.equal(general.independent, 13);
  assert.equal(general.shared, 1);
  const exact = projection(0, 0, 1, 1);
  assert.equal(exact.w, 1);
  assert.equal(exact.p, 0);
  assert.equal(exact.independent, exact.shared);
});

test('extreme signed errors give the same ranges throughout the shear', () => {
  const signs = [-1, 1];
  for (const e of [0, 0.5, 1, 2]) for (const r of [0, 4]) for (const d of [0, 1]) {
    for (let i = 0; i <= 20; i++) {
      const t = i / 20;
      const bounds = projection(e, r, d, t);
      let shared = 0, independent = 0;
      for (const a of signs) for (const b of signs) for (const c of signs) {
        const p = 2 * a * e + b * r;
        const w = 3 * a * e + 1.5 * b * r + c * d;
        shared = Math.max(shared, Math.abs(w - t * 1.5 * p));
        independent = Math.max(independent, Math.abs(w + t * 1.5 * p));
      }
      assert.ok(Math.abs(shared - bounds.shared) < 1e-13);
      assert.ok(Math.abs(independent - bounds.independent) < 1e-13);
    }
  }
});
