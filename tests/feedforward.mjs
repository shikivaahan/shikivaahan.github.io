import test from 'node:test';
import assert from 'node:assert/strict';
import { duration, response } from '../app/feedforward/response.ts';

function near(actual, expected, tolerance = 1e-10) {
  assert.ok(Math.abs(actual - expected) < tolerance, `${actual} vs ${expected}`);
}

test('fixed modes reproduce the step for different reference gains', () => {
  for (const f of [0, 0.5, 2, 4]) {
    const { samples } = response(f);
    samples.forEach(({ x, z }, i) => {
      const t = duration * i / (samples.length - 1);
      near(x, 1 + Math.exp(-t) * ((f - 1) * Math.sin(t) - Math.cos(t)));
      const slope = Math.exp(-t) * (f * Math.cos(t) + (2 - f) * Math.sin(t));
      near(2 * z, slope + 2 * x - f);
    });
  }
  near(response(0).peak, 1 + Math.exp(-Math.PI), 1e-7);
  near(response(2).peak, 1 + Math.exp(-Math.PI / 2), 2e-7);
});

test('a clipped actuator follows the forced plant while the integrator keeps running', () => {
  const { samples } = response(2, 1.5);
  const { x, z, applied, demand } = samples[(samples.length - 1) / duration];
  near(x, 1.5 * (1 - Math.exp(-1)));
  near(z, x - 0.5);
  assert.ok(demand > applied);
  near(applied, 1.5);
  assert.ok(samples.at(-1).applied < 1.5);
  near(samples.at(-1).x, 1, 0.005);
});
