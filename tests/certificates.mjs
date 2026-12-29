import test from 'node:test';
import assert from 'node:assert/strict';
import { handoff, projection } from '../app/certificates/bounds.ts';

test('a narrower theorem can settle the sign without moving the computed slope', () => {
  const broad = handoff(1, 0, 4);
  const exact = handoff(1, 0, 0);
  assert.equal(broad.within, true);
  assert.equal(broad.sign, 'undecided');
  assert.equal(exact.sign, 'positive');
  assert.equal(handoff(-1, 0, 0).sign, 'negative');
  assert.deepEqual(broad.rows.map(r => r.center), [1, 2, 2, 3, 3]);
  assert.deepEqual(broad.rows.map(r => r.center), exact.rows.map(r => r.center));
  assert.equal(handoff(1, 1, 0).sign, 'undecided');
  assert.equal(handoff(1, .5, 4).within, false);
});

test('the caller includes every endpoint combination and refuses to infer sign at zero', () => {
  for (const e of [0, .5, 1, 2]) for (const r of [0, 4]) {
    const { rows } = handoff(-2, e, r);
    for (const s of [-1, 1]) {
      const endpoint = rows.map(row => row.center + s * row.width);
      const x = -2 + s * e;
      const line = -4 + s * r;
      const scaled = (line + 2 * (x + 2)) * 1.5;
      assert.deepEqual(endpoint, [x, line, line + 2 * (x + 2), scaled, scaled + s]);
    }
  }
  assert.equal(handoff(1, 2 / 3, 0).sign, 'undecided');
});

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
