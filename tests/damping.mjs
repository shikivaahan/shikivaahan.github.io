import assert from 'node:assert/strict';
import test from 'node:test';
import { exact, simulate, steps, duration } from '../app/damping/model.ts';

function near(actual, expected, tolerance = 1e-10) {
  assert.ok(Math.abs(actual - expected) < tolerance, `${actual} vs ${expected}`);
}

test('reference releases from rest and satisfies the damped equation', () => {
  near(exact(0).x, 2);
  near(exact(0).v, 0);
  const dt = 1e-5;
  for (const t of [0, 0.15, 1.2, 3, 10]) {
    const { x, v } = exact(t);
    const a = exact(t - dt), b = exact(t + dt);
    near((b.x - a.x) / (2 * dt), v, 1e-8);
    near((b.v - a.v) / (2 * dt), -4 * x - v / 4, 1e-8);
  }
});

test('old velocity leaves the spring stretched even as kinetic energy appears', () => {
  const { samples } = simulate(0.1);
  near(samples[1].x, 2);
  near(samples[1].v, -0.8);
  near(samples[1].energy, 8.32);
  near(samples[2].v, -1.58);
  near(samples[100].energy, 37.4836069638);
});

test('disk criterion predicts modal growth, not monotone mechanical energy', () => {
  const radius = ({ x, v }) => Math.sqrt(4 * x ** 2 + x * v / 4 + v ** 2);
  for (const h of steps) {
    const { gain, count, samples, re, im } = simulate(h);
    near(h * count, duration);
    near(gain, Math.hypot(re, im));
    assert.equal(Math.sign(gain - 1), Math.sign(h - 1 / 16));
    near(radius(samples[count]), 4 * gain ** count);
    assert.ok(samples[1].energy > 8);
  }
});

test('stable coarse step overstates residual energy; refinement improves it', () => {
  const end = h => simulate(h).samples.at(-1).energy;
  near(end(0.05), 5.09972477316);
  near(exact(10).energy, 0.69350772955);
  const ratio = (end(0.01) - exact(10).energy) / (end(0.005) - exact(10).energy);
  assert.ok(ratio > 2 && ratio < 2.3);
});
