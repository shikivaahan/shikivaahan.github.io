import assert from 'node:assert/strict';
import test from 'node:test';
import { inlet } from '../app/fan/model.ts';

test('two subsonic speeds give a supersonic relative inlet at the tip', () => {
  const tip = inlet(2900, 200, 288, 1);
  assert.ok(Math.abs(tip.sound - 340.174) < 0.001);
  assert.ok(Math.abs(tip.blade - 303.687) < 0.001);
  assert.ok(Math.abs(tip.mach - 1.06895) < 0.00001);
  assert.ok(inlet(2900, 150, 288, 1).mach < 1);
  assert.ok(inlet(2900, 150, 270, 1).mach > 1);
});

test('a 3-4-5 velocity triangle crosses Mach one at the predicted radius', () => {
  const sound = Math.sqrt(1.4 * 287 * 250);
  const rpm = 30 * sound / Math.PI;
  const crossing = inlet(rpm, 0.6 * sound, 250, 0.8);
  assert.ok(Math.abs(crossing.sonicRadius - 0.8) < 1e-12);
  assert.ok(Math.abs(crossing.mach - 1) < 1e-12);
  assert.ok(inlet(1800, 80, 315, 1).sonicRadius > 1);
});
