import test from 'node:test';
import assert from 'node:assert/strict';
import { simulate, exactPressure } from '../app/hammer/characteristics.ts';

test('lossless, aligned characteristics return the initial velocity after four crossings', () => {
  for (const harmonic of [1, 3]) {
    const result = simulate(8, 1, 0, harmonic);
    for (let i = 0; i < result.pressure.length; i++) {
      const phase = harmonic * Math.PI * i / 16;
      assert.ok(Math.abs(result.pressure[i] - Math.sin(phase)) < 1e-13);
      assert.ok(Math.abs(result.velocity[i] - Math.cos(phase)) < 1e-13);
    }
  }
});

test('reduced amplitudes agree with interpolating both characteristics on a pipe grid', () => {
  const n = 8;
  const drag = 0.05;
  const { w, velocity, pressure, dt } = simulate(n, 0.5, drag, 3);
  const half = Math.exp(-drag * dt / 2);
  let u = Array.from({ length: n + 1 }, (_, j) => Math.cos(w * j / n));
  let p = u.map(() => 0);
  for (let i = 1; i < pressure.length; i++) {
    const right = u.map((v, j) => p[j] + half * v);
    const left = u.map((v, j) => p[j] - half * v);
    for (let j = 0; j <= n; j++) {
      const incoming = j === 0 ? -(left[0] + left[1]) / 2 : (right[j] + right[j - 1]) / 2;
      const returning = j === n ? incoming : (left[j] + left[j + 1]) / 2;
      u[j] = half * (incoming - returning) / 2;
      p[j] = (incoming + returning) / 2;
      assert.ok(Math.abs(p[j] - pressure[i] * Math.sin(w * j / n)) < 1e-13);
      assert.ok(Math.abs(u[j] - velocity[i] * Math.cos(w * j / n)) < 1e-13);
    }
  }
});

test('co-refinement improves the solution of the weak-drag equations but spoils the target fit', () => {
  const runs = [8, 16, 32, 64, 128].map(n => simulate(n, 0.5, 0.05, 1));
  assert.ok(runs[0].targetError < 1 && runs[0].modelError > 22);
  assert.ok(runs[4].targetError > 19 && runs[4].modelError < 2);
  for (let i = 1; i < runs.length; i++) {
    assert.ok(runs[i].modelError < runs[i - 1].modelError);
    assert.ok(runs[i].targetError > runs[i - 1].targetError);
  }
  assert.ok(simulate(8, 0.5, 0.05, 3).targetError > 20);
});

test('aligned splitting converges to the damped analytic solution', () => {
  const w = Math.PI / 2;
  const t = Math.PI / (2 * Math.sqrt(w ** 2 - 0.01));
  assert.ok(Math.abs(exactPressure(w, 0.2, t) - w * 2 * t / Math.PI * Math.exp(-0.1 * t)) < 1e-14);
  const coarse = simulate(8, 1, 0.2, 1);
  const fine = simulate(16, 1, 0.2, 1);
  assert.ok(coarse.targetError < 0.01);
  assert.ok(fine.targetError < coarse.targetError / 3.9);
});
