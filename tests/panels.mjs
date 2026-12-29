import assert from 'node:assert/strict';
import test from 'node:test';
import { incidence, kutta, pressure, section, solve, tangent } from '../app/panels/model.ts';

const meshes = [8, 16, 32, 64, 128].map(solve);

test('quarter-panel wall error falls while pure sources retain zero circulation and lift', () => {
  let previous = Infinity;
  for (const mesh of meshes) {
    const n = mesh.arcs.length;
    // RMS of cos(a + delta) - cos(a) over a complete revolution.
    assert.ok(Math.abs(mesh.rms - Math.SQRT2 * Math.sin(Math.PI / (4 * n))) < 1e-14);
    assert.ok(mesh.rms < 0.51 * previous);
    previous = mesh.rms;
    const { samples, lift } = pressure(mesh, 0);
    assert.ok(Math.abs(samples.reduce((sum, p) => sum + p.velocity, 0) / n) < 1e-13);
    assert.ok(Math.abs(lift) < 1e-13);
  }
});

test('pressure sums approach lift from circulation with either sign and beyond the Kutta value', () => {
  for (const g of [0.25, kutta, 1.5 * kutta]) {
    let previous = Infinity;
    for (const mesh of meshes) {
      const { samples, lift } = pressure(mesh, g);
      const error = Math.abs(lift + 2 * Math.PI * g);
      assert.ok(error < previous * 0.51);
      previous = error;
      if (samples.length === 128) {
        assert.ok(error < 0.019);
        for (const { theta, cp } of samples) {
          const exact = 1 - (g - 2 * Math.sin(theta - incidence)) ** 2;
          assert.ok(Math.abs(cp - exact) < 0.056);
        }
      }
    }
  }
});

test('only the selected flow has a finite limiting speed at the mapped cusp', () => {
  const speed = (h, spin) => {
    const p = section(h);
    const q = section(h / 2);
    return Math.abs(tangent(0.75 * h, spin)) * 1.1 * h / 2 / Math.hypot(p.x - q.x, p.y - q.y);
  };
  assert.ok(speed(0.0001, 0) > 9 * speed(0.001, 0));
  assert.ok(Math.abs(speed(0.0001, kutta) - Math.cos(incidence) / 1.1) < 0.0001);
  assert.ok(Math.abs(section(0).x - 2) < 1e-14);
  assert.ok(Math.abs(section(Math.PI).x + 1.2 + 1 / 1.2) < 1e-14);
});
