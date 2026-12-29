import test from 'node:test';
import assert from 'node:assert/strict';
import { beam } from '../app/fog/beam.ts';

test('a receiver on the top boundary still sees the full slant path', () => {
  const top = beam(0.6, 0.05);
  assert.equal(top.fraction, 1);
  assert.ok(Math.abs(top.length - Math.sqrt(1600.16)) < 1e-10);
  assert.equal(beam(0.2, 0.05).transmission, Math.exp(-2));
});

test('the raised ray exits after ten horizontal metres, enough to hide twice the extinction', () => {
  const high = beam(1.8, 0.1);
  const low = beam(0.2, 0.1);
  const centre = beam(0.2, 0.05);
  assert.ok(Math.abs(high.length - Math.sqrt(100.16)) < 1e-10);
  assert.ok(high.transmission > centre.transmission);
  assert.ok(low.transmission < centre.transmission);
  assert.ok(Math.abs(low.transmission - centre.transmission ** 2) < 1e-12);
});
