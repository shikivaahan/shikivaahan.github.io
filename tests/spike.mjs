import test from 'node:test';
import assert from 'node:assert/strict';
import { project } from '../app/spike/vortex.ts';

const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-12, `${actual} vs ${expected}`);

test('one vector cancels; cutting through the centre exposes opposite velocities', () => {
  const whole = project(1, 1);
  close(whole.energy, 16777216 / 10418625);
  assert.equal(whole.resolved, 0);
  const split = project(2, 1);
  close(split.cells[0].u, 64 / 225);
  close(split.cells[0].v, -64 / 225);
  close(split.cells[3].u, -64 / 225);
  close(split.resolved / split.energy, 1029 / 2560);
});

test('shrinking within eight fixed cells reduces resolved energy sixteenfold, not twofold', () => {
  const wide = project(2, 1);
  const narrow = project(2, .5);
  close(narrow.resolved, wide.resolved / 16);
  close(narrow.energy, wide.energy / 2);
  close(project(4, .5).resolved, wide.resolved / 2);
});

test('nested meshes recover energy from below for each supported width', () => {
  for (const a of [1, .5, .25]) {
    let previous = 0;
    for (let n = 2; n <= 16 / a; n *= 2) {
      const { resolved, energy } = project(n, a);
      assert.ok(previous < resolved && resolved < energy);
      previous = resolved;
    }
    // Exact five-point Boole integration of the quartics, 16 cells across the vortex.
    close(previous / project(1, a).energy, .9788894070897582);
  }
});
