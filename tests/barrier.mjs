import test from 'node:test';
import assert from 'node:assert/strict';
import { equilibrium } from '../app/barrier/model.ts';

test('the closest point on each slack line balances both gradient components', () => {
  for (let b = -2; b <= 2; b += 0.25) {
    for (let k = 0; k <= 18; k++) {
      const epsilon = 10 ** -k;
      const { slack, multiplier } = equilibrium(b, epsilon);
      const x = -(b + slack) / 10;
      const y = -3 * x;
      assert.ok(slack > 0 && multiplier > 0);
      assert.ok(Math.abs(slack * multiplier / epsilon - 1) < 5e-16);
      assert.ok(Math.abs(2 * x + multiplier) < 1e-15);
      assert.ok(Math.abs(2 * y - 3 * multiplier) < 1e-15);
    }
  }
});

test('at contact without load both factors follow square roots', () => {
  const { slack, multiplier } = equilibrium(0, 0.05);
  assert.equal(slack, 0.5);
  assert.equal(multiplier, 0.1);
});

test('the smaller factor survives rounding of the discriminant on either side', () => {
  const epsilon = 1e-18;
  assert.equal(Math.sqrt(1 + 5 * epsilon) - 1, 0);
  const pressed = equilibrium(2, epsilon);
  assert.equal(pressed.multiplier, 0.4);
  assert.ok(Math.abs(pressed.slack / epsilon - 2.5) < 1e-15);
  const free = equilibrium(-2, epsilon);
  assert.equal(free.slack, 2);
  assert.equal(free.multiplier, epsilon / 2);
});
