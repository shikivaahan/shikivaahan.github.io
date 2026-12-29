import test from 'node:test';
import assert from 'node:assert/strict';
import { encounter, excess, mu, planetSpeed } from '../app/flyby/encounter.ts';

function close(actual, expected, tolerance = 1e-8) {
  assert.ok(Math.abs(actual - expected) < tolerance, actual + ' vs ' + expected);
}

test('physical time, tangent velocity and two-body energy agree across the window', () => {
  for (const rp of [8000, 10000, 20000]) for (const side of [1, -1]) {
    const { state } = encounter(rp, side);
    close(state(0).r, rp);
    close(state(0).radial, 0);
    for (const t of [-4500, -300, 0, 1500, 4500]) {
      const p = state(t), before = state(t - .01), after = state(t + .01);
      close(Math.hypot(p.x, p.y), p.r);
      close((after.x - before.x) / .02, p.ux);
      close((after.y - before.y) / .02, p.uy);
      close(p.relative ** 2 - 2 * mu / p.r, excess ** 2);
      close(p.relative, state(-t).relative);
      assert.ok(p.relative > excess);
    }
  }
});

test('mirrored 60 degree bends exchange opposite energy with the moving planet', () => {
  for (const side of [1, -1]) {
    const pass = encounter(10000, side);
    close(pass.turn, Math.PI / 3);
    const inbound = pass.state(-1e10), outbound = pass.state(1e10);
    close(inbound.ux, 0);
    close(inbound.uy, excess, 2e-6);
    close(outbound.ux, pass.outX, 2e-6);
    close(outbound.uy, pass.outY, 2e-6);
    close(outbound.solar, pass.departure, 2e-6);
    close((pass.departure ** 2 - pass.arrival ** 2) / 2, side * planetSpeed * 4 * Math.sqrt(3));
  }
});
