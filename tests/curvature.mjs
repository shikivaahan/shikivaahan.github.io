import { test } from 'node:test';
import assert from 'node:assert/strict';
import { height, section } from '../app/curvature/model.ts';

function near(actual, expected) {
  assert.ok(Math.abs(actual - expected) < 1e-12, `${actual} != ${expected}`);
}

test('the two surfaces match on both unit diagonals, even under tilt', () => {
  for (const saddle of [false, true]) {
    for (const tilt of [-0.5, 0, 0.5]) {
      const plus = section(45, tilt, saddle), minus = section(-45, tilt, saddle);
      near(plus.slope, tilt);
      near(minus.slope, 0);
      near(plus.second, -1);
      near(minus.second, -3);
    }
  }
});

test('the x section exposes the hidden saddle', () => {
  near(section(0, 0, false).second, -2);
  near(section(0, 0, true).second, 1);
  near(section(90, 0, true).second, -5);
});

test('section heights agree with surface samples in both directions', () => {
  for (const degrees of [-90, -54, -17, 0, 27, 69, 90]) {
    const { x, y, slope, second } = section(degrees, -0.4, true);
    near(Math.hypot(x, y), 1);
    for (const s of [-1, -0.3, 0.2, 1]) {
      near(s * slope + s * s * second / 2, height(s * x, s * y, -0.4, true));
    }
  }
});
