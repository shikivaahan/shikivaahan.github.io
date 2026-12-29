import assert from 'node:assert/strict';
import test from 'node:test';
import { transform } from '../app/laplace/endpoint.ts';

function near(actual, expected, tolerance = 1e-12) {
  assert.ok(Math.abs(actual - expected) < tolerance, `${actual} != ${expected}`);
}

test('the boundary integral revisits zero without approaching the inverse', () => {
  const { inverse, integral } = transform(1, 1);
  near(inverse.y, -1);
  for (const n of [0, 1, 12]) {
    near(integral(2 * n * Math.PI).y, 0);
    near(integral((2 * n + 1) * Math.PI).y, -2);
  }
  near(integral(Math.PI / 2).x, 1);
});

test('the pole is removable at finite time; a negative inverse can accompany positive growth', () => {
  const pole = transform(1, 0);
  assert.equal(pole.inverse, null);
  assert.deepEqual(pole.integral(7), { x: 7, y: 0 });
  near(transform(1 + 1e-14, 0).integral(7).x, 7);
  const growing = transform(0, 0);
  near(growing.inverse.x, -1);
  near(growing.integral(Math.log(3)).x, 2);
});

test('complex endpoint and traced length match independent midpoint integration', () => {
  for (const [sigma, omega] of [[1.5, -2], [0.6, 1.25], [1, 0.5]]) {
    const model = transform(sigma, omega);
    const dt = 0.0001;
    let x = 0, y = 0, arc = 0, halfArc = 0;
    for (let j = 0; j < 20000; j++) {
      const t = dt * (j + 0.5);
      const ds = Math.exp((1 - sigma) * t) * dt;
      arc += ds;
      if (j < 10000) halfArc += ds;
      x += ds * Math.cos(omega * t);
      y -= ds * Math.sin(omega * t);
    }
    near(model.integral(2).x, x, 1e-8);
    near(model.integral(2).y, y, 1e-8);
    near(model.arcFraction(1, 2), halfArc / arc, 1e-8);
  }
});
