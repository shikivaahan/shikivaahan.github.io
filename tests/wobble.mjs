import test from 'node:test';
import assert from 'node:assert/strict';
import { compare } from '../app/wobble/momentum.ts';

function near(actual, expected) {
  assert.ok(Math.abs(actual - expected) < 1e-12, `${actual} vs ${expected}`);
}

test('one initial state, two different aligned spins', () => {
  for (const key of ['internal', 'external']) {
    const start = compare(0)[key];
    near(start.angle, 60);
    near(start.rate, Math.sqrt(13));
    near(start.spin, 1);
    near(start.energy, 7);
  }
  const { internal, external } = compare(100);
  near(internal.angle, 0);
  near(external.angle, 0);
  near(internal.spin, 2);
  near(internal.energy, 4);
  near(external.spin, 1);
  near(external.energy, 1);
});

test('only the internal path trades half the lost transverse energy for axial energy', () => {
  for (let i = 1; i <= 100; i++) {
    const { transverse, internal, external } = compare(i);
    const lost = 6 - transverse ** 2 / 2;
    near(Math.hypot(transverse, internal.axial), 4);
    near(internal.spin ** 2 - 1, lost / 2);
    near(internal.energy, 7 - lost / 2);
    assert.ok(internal.rate < Math.sqrt(13));
    near(external.spin, 1);
    near(external.energy, 7 - lost);
  }
});
