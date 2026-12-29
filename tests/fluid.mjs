import test from 'node:test';
import assert from 'node:assert/strict';
import { field, release, tracer } from '../app/fluid/shear.ts';

const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-8, a + ' != ' + b);
const h = 1e-5;

test('both paths follow the arrows, only the translating pattern transports curl', () => {
  for (const frozen of [false, true]) {
    for (const t of [0, 0.7, 2, Math.PI]) {
      const { x, omega } = tracer(t, frozen);
      const left = tracer(t - h, frozen), right = tracer(t + h, frozen);
      const { u, v } = field(x, t, frozen);
      near((right.x - left.x) / (2 * h), u);
      near((right.y - left.y) / (2 * h), v);
      near((field(x + h, t, frozen).v - field(x - h, t, frozen).v) / (2 * h), omega);
      near((right.omega - left.omega) / (2 * h), frozen ? -v : 0);
    }
  }
});

test('the fixed and travelling readings exchange roles after half a period', () => {
  for (const frozen of [false, true]) {
    near(field(release, Math.PI, frozen).omega, frozen ? 0.5 : -0.5);
    near(tracer(Math.PI, frozen).omega, frozen ? -0.5 : 0.5);
    near(tracer(Math.PI, frozen).y, frozen ? 1 : Math.PI * Math.sqrt(3) / 2);
  }
});
