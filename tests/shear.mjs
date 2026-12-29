import test from 'node:test';
import assert from 'node:assert/strict';
import { project } from '../app/shear/model.ts';

function near(actual, expected) {
  assert.ok(Math.abs(actual - expected) < 1e-12, `${actual} ≠ ${expected}`);
}

test('the vertical input separates the tips but not the readings', () => {
  const { a, s, work } = project(1, 90);
  near(a.x, 1); near(a.y, 1);
  near(s.x, 0.5); near(s.y, 1);
  near(work, 1);
});

test('the symmetric map collapses a diagonal while the shear preserves its length at the threshold', () => {
  const { a, s, work } = project(2, 135);
  near(Math.hypot(s.x, s.y), 0);
  near(Math.hypot(a.x, a.y), 1);
  near(work, 0);
});

test('both projections agree with the principal-axis formula across the whole dial', () => {
  for (const k of [0, 1, 1.95, 2, 2.05, 3]) {
    for (let angle = 0; angle < 360; angle++) {
      const { x, y, a, s, work } = project(k, angle);
      const expected = (1 + k / 2) * (x + y) ** 2 / 2 + (1 - k / 2) * (y - x) ** 2 / 2;
      near(work, expected);
      near(x * s.x + y * s.y, expected);
      near(Math.hypot(a.x - s.x, a.y - s.y), k / 2);
    }
  }
});

test('the highlighted sectors meet zero work at both edges', () => {
  for (const k of [2.05, 2.5, 3]) {
    const width = project(k, 135).halfWidth * 180 / Math.PI;
    for (const centre of [135, 315]) {
      for (const sign of [-1, 1]) {
        near(project(k, centre + sign * width).work, 0);
        assert.ok(project(k, centre + sign * (width - 1)).work < 0);
        assert.ok(project(k, centre + sign * (width + 1)).work > 0);
      }
    }
  }
});
