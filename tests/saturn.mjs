import assert from 'node:assert/strict';
import test from 'node:test';
import { budget, required, vertical } from '../app/saturn/impulse.ts';

const near = (x, y) => assert.ok(Math.abs(x - y) < 1e-10, `${x} vs ${y}`);

test('equal endpoint magnitudes and a 30 degree separation', () => {
  near(Math.hypot(vertical, required / 2), 1);
  near(vertical ** 2 - (required / 2) ** 2, Math.sqrt(3) / 2);
});

test('moving the same two-hour command out to Saturn reverses the verdict', () => {
  const here = budget(1, 2, 0, 1);
  const there = budget(9.5, 2, 0, 1);
  near(here.delivered / there.delivered, 90.25);
  assert.ok(here.delivered > required && there.delivered < required);
  near(there.delivered, 0.007243570707);
});

test('one week admits short ramps but not a triangle; two weeks recover the area', () => {
  const week = ramp => budget(9.5, 168, ramp, 1).delivered;
  assert.ok(week(.14) > required && week(.15) < required);
  near(week(0), budget(9.5, 336, .5, 1).delivered);
  assert.ok(week(.5) < required);
});

test('scrubbing through both corners integrates the trapezoid continuously', () => {
  for (const [time, area] of [[0, 0], [.1, .025], [.2, .1], [.5, .4], [.8, .7], [.9, .775], [1, .8]]) {
    const v = budget(1, 2, .2, time);
    near(v.delivered / v.ceiling, area);
  }
  near(budget(1, 2, 0, 0).delivered, 0);
});
