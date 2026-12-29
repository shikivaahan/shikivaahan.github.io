import test from 'node:test';
import assert from 'node:assert/strict';
import { spin } from '../app/propagator/torque.ts';

function close(actual, expected, tolerance = 1e-10) {
  assert.ok(Math.abs(actual - expected) < tolerance, `${actual} vs ${expected}`);
}

test('fixed tilt, opposite lever arm: same force, opposite torque', () => {
  for (const phase of [0, 45, 110, 180]) {
    const a = spin(phase, 3, false);
    const b = spin(phase + 180, 3, false);
    close(a.force, 2 * (1361 / 299792458) * 100 * 2 / 3 * 1e6);
    close(a.force, b.force);
    close(a.tx, -b.tx);
    close(a.ty, -b.ty);
    close(a.tx * a.x + a.ty * a.y, 0);
    close(Math.hypot(a.tx, a.ty), a.force * 0.03);
  }
  close(spin(90, 5, false).tx, -spin(0, 5, false).ty);
  close(spin(20, 0, false).ty, 0);
});

test('direct light vanishes but accumulated angular impulse survives eclipse', () => {
  for (const cut of [true, false]) {
    let hx = 0, hy = 0;
    const dt = 60 / 3600;
    for (let i = 0; i < 3600; i++) {
      const t = spin((i + 0.5) / 10, 4, cut);
      hx += t.tx * dt;
      hy += t.ty * dt;
      if ((i + 1) % 450 === 0) {
        const state = spin((i + 1) / 10, 4, cut);
        close(state.hx, hx, 0.0001);
        close(state.hy, hy, 0.0001);
      }
    }
    const end = spin(360, 4, cut);
    close(end.hy, 0);
    if (cut) {
      close(end.force, 0);
      close(end.tx, 0);
      close(end.ty, 0);
      close(end.hx, spin(180, 4, false).hx);
      assert.ok(end.hx < 0);
    } else close(end.hx, 0);
  }
});
