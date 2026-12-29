import test from 'node:test';
import assert from 'node:assert/strict';
import { compare, timedPoint } from '../app/shape/orbit.ts';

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
