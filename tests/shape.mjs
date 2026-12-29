import test from 'node:test';
import assert from 'node:assert/strict';
import { compare, timedPoint, sample, project, fitRadii, readings } from '../app/shape/orbit.ts';

const near = (a, b) => assert.ok(Math.abs(a - b) < 2e-13, `${a} != ${b}`);

test('assigned directions erase size and eccentricity but do not match the data', () => {
  const circle = compare(1, 0, false);
  assert.ok(circle.rms > 0.5);
  for (const size of [0.8, 1.4]) {
    const other = compare(size, 0.75, false);
    near(other.rms, circle.rms);
    other.rows.forEach(({ x, y, radius, ux, uy }, i) => {
      near(radius, Math.hypot(x, y));
      near(ux, x / radius);
      near(uy, y / radius);
      near(radius + Math.hypot(x + 1.5 * size, y), 2 * size);
      near(ux, circle.rows[i].ux);
      near(uy, circle.rows[i].uy);
    });
  }
});

test('equal time steps depend on both parameters and run past one lap', () => {
  near(compare(1, 0.2, true).rms, 0);
  assert.ok(compare(1.1, 0.2, true).rms > 0.1);
  assert.ok(compare(1, 0, true).rms > 0.1);
  const last = compare(1, 0, true).rows[9];
  near(last.x, Math.cos(72 * Math.PI / 180));
  near(last.y, Math.sin(72 * Math.PI / 180));
});

test('Kepler flight reaches the far end at half a period and sweeps the specified area', () => {
  for (const a of [0.8, 1, 1.4]) {
    const e = 0.75;
    near(timedPoint(a, e, Math.PI * a ** 1.5).x, -a * (1 + e));
    for (let row = 0; row < 10; row++) {
      const t = row * 4 * Math.PI / 15;
      const { x, y } = timedPoint(a, e, t);
      const E = Math.atan2(y / Math.sqrt(1 - e * e), x + a * e);
      near(Math.sin(E - e * Math.sin(E)), Math.sin(t / a ** 1.5));
      near(Math.cos(E - e * Math.sin(E)), Math.cos(t / a ** 1.5));
    }
  }
});

test('continuous sampling distinguishes the two clocks and projection preserves each ray', () => {
  // At index 3.75 the reference satellite is at apoapsis, not 135°.
  near(sample(1, .2, true, 3.75).x, -1.2);
  near(sample(1, .2, false, 3.75).ux, -Math.SQRT1_2);
  for (const i of [1, 5]) {
    const p = sample(1.25, .6, false, i);
    const q = sample(.8, .1, false, i);
    assert.ok(Math.abs(q.radius - p.radius) > .1);
    for (const fraction of [0, .2, .8, 1]) {
      const { x, y } = project(p, fraction);
      near(x * p.y - y * p.x, 0);
      near(Math.hypot(x, y), p.radius + fraction * (1 - p.radius));
    }
    near(project(p, 1).x, project(q, 1).x);
    near(project(p, 1).y, project(q, 1).y);
  }
});

test('a rotated, rescaled ellipse is recovered without times or a known periapsis', () => {
  // Eccentric anomaly coordinates, then rotate by atan2(4, 3).
  const points = [0, .4, 1, 1.7, 2.8, 3, 5].map(E => {
    const x = 3 * (Math.cos(E) - .6), y = 2.4 * Math.sin(E);
    const radius = Math.hypot(x, y);
    return { ux: (.6*x - .8*y)/radius, uy: (.8*x + .6*y)/radius, radius };
  });
  assert.equal(fitRadii(points.slice(0, 2)), null);
  const fit = fitRadii(points);
  near(fit.a, 3);
  near(fit.e, .6);
  near(fit.omega, Math.atan2(4, 3));
});

test('restored radii constrain the fit; shuffled noisy data satisfy all normal equations', () => {
  for (const shuffled of [true, false]) {
    const exact = readings(shuffled, 0);
    for (let n = 3; n <= 10; n++) {
      const fit = fitRadii(exact.slice(0, n));
      near(fit.a, 1);
      near(fit.e, .2);
    }
    for (const error of [-5, 5]) {
      const data = readings(shuffled, error);
      const fit = fitRadii(data);
      assert.ok(Math.abs(fit.e - .2) > .005);
      near(fit.a, fitRadii(readings(!shuffled, error)).a);
      for (const weight of [() => 1, p => p.ux, p => p.uy]) {
        near(data.reduce((sum, p) => sum + weight(p) *
          (fit.c + fit.d*p.ux + fit.g*p.uy - 1/p.radius), 0), 0);
      }
    }
  }
});
