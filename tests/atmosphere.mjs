import test from 'node:test';
import assert from 'node:assert/strict';
import { readings } from '../app/atmosphere/datum.ts';

test('equatorial radius passes the equator exactly and fails near the pole', () => {
  const equator = readings(400, 0);
  assert.ok(Math.abs(equator[2].height - 400) < 1e-9);
  assert.equal(equator[2].ratio, 1);
  assert.equal(equator[1].height.toFixed(3), '421.371');
  assert.equal(equator[1].ratio.toFixed(4), '0.6831');
  const north = readings(400, 89.9);
  assert.ok(Math.abs(north[2].height - 378.6153799098847) < 1e-9);
  assert.equal(north[2].ratio.toFixed(4), '1.4631');
  assert.ok(north[1].height < 400 && north[1].ratio > 1);
});

test('the drag ratio cannot be reused across heights or latitudes', () => {
  assert.equal(readings(400, 45)[2].ratio.toFixed(4), '1.2121');
  assert.equal(readings(200, 89.9)[2].ratio.toFixed(3), '2.031');
  assert.equal(readings(600, 89.9)[2].ratio.toFixed(3), '1.366');
});
