import { test } from 'node:test';
import assert from 'node:assert/strict';
import { compare } from '../app/torsion/model.ts';

function close(actual, expected) {
  assert.ok(Math.abs(actual - expected) < 1e-10, `${actual} vs ${expected}`);
}

test('closed flow balances the torque and the twist agrees with the exact annulus to thin-wall order', () => {
  const tube = compare(1, 0.3);
  close(2 * Math.PI * 20 ** 2 * tube.closedStress * 1, 300);
  const polar = Math.PI / 2 * (20.5 ** 4 - 19.5 ** 4);
  const exact = 300 * 1000 / (45000 * polar);
  assert.ok(Math.abs(tube.closedAngle / exact - 1) < 0.001);
  close(tube.ratio, 1200);
  close(tube.slip, 0.4);
});

test('slit wall shear energy equals work of a gradually applied torque', () => {
  const tube = compare(1.6, 0.24);
  const volume = 40 * Math.PI * 1.6 * 1000;
  const meanSquare = tube.slitStress ** 2 / 3;
  close(volume * meanSquare / (2 * 45000), 240 * tube.slitAngle / 2);
});

test('doubling the wall reduces twist by two or eight, depending on the seam', () => {
  const thin = compare(1, 0.3);
  const thick = compare(2, 0.3);
  close(thin.closedAngle / thick.closedAngle, 2);
  close(thin.slitAngle / thick.slitAngle, 8);
  close(thick.slip, 0.05);
});
